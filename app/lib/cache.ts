/**
 * IndexedDB cache via localForage.
 *
 * Strategy: stale-while-revalidate.
 * - On app load, read cached tasks and show them immediately (fromCache=true badge).
 * - Fetch fresh data in the background; replace cache + clear badge when done.
 * - Writes are fire-and-forget (non-blocking) — we never await them on the hot path.
 */

import localforage from "localforage";
import type { Task } from "@/app/types/domain";

const TASKS_KEY = "annotation_console_tasks_v1";

export async function getCachedTasks(): Promise<Task[] | null> {
  try {
    return await localforage.getItem<Task[]>(TASKS_KEY);
  } catch {
    return null;
  }
}

// Fire-and-forget — caller does not await this.
export function persistTasks(tasks: Task[]): void {
  localforage.setItem(TASKS_KEY, tasks).catch(() => {
    // Non-critical; silently ignore write failures.
  });
}
