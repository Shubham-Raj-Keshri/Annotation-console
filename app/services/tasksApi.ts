import type { RawTasksPage, RawTask } from "@/app/types/api";
import { normalizeTask, normalizeTasksPage } from "@/app/utils/normalize";
import type { Task, TasksPage } from "@/app/types/domain";

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000";

async function apiFetch<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { signal });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchTasksPage(page: number, pageSize: number): Promise<TasksPage> {
  const raw = await apiFetch<RawTasksPage>(
    `/api/tasks?page=${page}&pageSize=${pageSize}`
  );
  return normalizeTasksPage(raw);
}

export async function fetchTaskById(id: string): Promise<Task> {
  const raw = await apiFetch<RawTask>(`/api/tasks/${id}`);
  return normalizeTask(raw);
}

// Returns an AbortController so the caller can cancel mid-stream.
export function streamTaskSummary(
  id: string,
  onChunk: (chunk: string) => void,
  onDone: () => void,
  onError: (err: Error) => void
): AbortController {
  const controller = new AbortController();

  (async () => {
    try {
      const res = await fetch(`${BASE}/api/tasks/${id}/summary`, {
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error(`Stream ${res.status}: ${res.statusText}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE frames are separated by double newlines
        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          if (frame.startsWith("event: done")) {
            onDone();
            return;
          }
          if (frame.startsWith("data: ")) {
            try {
              const payload = JSON.parse(frame.slice(6)) as string;
              onChunk(payload);
            } catch {
              // malformed frame — skip silently, don't crash
            }
          }
        }
      }
      onDone();
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return; // intentional cancel
      onError(e instanceof Error ? e : new Error("Stream failed"));
    }
  })();

  return controller;
}
