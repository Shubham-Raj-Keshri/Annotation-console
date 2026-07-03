/**
 * normalize.ts
 *
 * Converts raw API payloads into clean domain models.
 *
 * Assumptions documented:
 * - Any task type not in the known set becomes "unknown" (e.g. "video").
 * - Status strings are lowercased and trimmed before matching; "qa" maps to "qa".
 *   "InProgress" and "in_progress" both map to "in_progress".
 *   Anything unrecognised becomes "unknown" — we never crash or silently drop.
 * - annotationCount: coerced to number via parseInt; NaN becomes 0.
 * - updatedAt: if it's a number we use it directly; if it's a string we parse it
 *   via Date — invalid strings become Date.now() so the record still renders.
 * - assignee null is preserved as null (unassigned).
 * - meta is passed through as-is; it's free-form and the UI treats it as opaque.
 */

import type { RawTask, RawTasksPage } from "@/app/types/api";
import type { Task, TaskType, TaskStatus, TasksPage } from "@/app/types/domain";

const KNOWN_TYPES = new Set<string>(["image", "audio", "text"]);

function normalizeType(raw: string): TaskType {
  const v = raw?.trim().toLowerCase();
  if (KNOWN_TYPES.has(v)) return v as TaskType;
  return "unknown";
}

// Maps every casing/spelling variant the server produces to a canonical value.
const STATUS_MAP: Record<string, TaskStatus> = {
  todo: "todo",
  in_progress: "in_progress",
  inprogress: "in_progress",
  done: "done",
  qa: "qa",
  blocked: "blocked",
};

function normalizeStatus(raw: string): TaskStatus {
  if (!raw) return "unknown";
  const key = raw.trim().toLowerCase().replace(/[^a-z_]/g, "");
  return STATUS_MAP[key] ?? "unknown";
}

function normalizeTimestamp(raw: number | string): number {
  if (typeof raw === "number") return raw;
  const parsed = new Date(raw).getTime();
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

function normalizeCount(raw: number | string): number {
  const n = typeof raw === "number" ? raw : parseInt(raw, 10);
  return Number.isNaN(n) ? 0 : n;
}

export function normalizeTask(raw: RawTask): Task {
  return {
    id: raw.id,
    title: raw.title ?? "",
    type: normalizeType(raw.type ?? ""),
    status: normalizeStatus(raw.status ?? ""),
    assignee: raw.assignee ?? null,
    annotationCount: normalizeCount(raw.annotationCount),
    updatedAt: normalizeTimestamp(raw.updatedAt),
    meta: raw.meta ?? {},
  };
}

export function normalizeTasksPage(raw: RawTasksPage): TasksPage {
  return {
    page: raw.page,
    pageSize: raw.pageSize,
    total: raw.total,
    items: raw.items.map(normalizeTask),
  };
}
