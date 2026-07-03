// Domain types — the clean internal model the UI works with.
// Raw API shapes live in api.ts; nothing outside normalize.ts should touch them.

export type TaskType = "image" | "audio" | "text" | "unknown";

export type TaskStatus =
  | "todo"
  | "in_progress"
  | "done"
  | "qa"
  | "blocked"
  | "unknown";

export interface Assignee {
  id: string;
  name: string;
}

export interface TaskMeta {
  priority?: string;
  note?: string;
  [key: string]: unknown;
}

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  status: TaskStatus;
  assignee: Assignee | null;
  annotationCount: number;
  updatedAt: number; // always epoch-ms internally
  meta: TaskMeta;
}

export interface TasksPage {
  page: number;
  pageSize: number;
  total: number;
  items: Task[];
}

// WebSocket event shapes (discriminated union)
export type WsEvent =
  | { kind: "task.updated"; payload: { id: string; status: string; updatedAt: number } }
  | { kind: "task.assigned"; payload: { id: string; assignee: Assignee | null } }
  | { kind: "annotation.created"; payload: { taskId: string; by: string; at: number } };

export type SortField = "updatedAt" | "annotationCount";
export type SortDir = "asc" | "desc";

export interface FilterState {
  search: string;
  type: TaskType | "all";
  status: TaskStatus | "all";
  sortField: SortField;
  sortDir: SortDir;
}
