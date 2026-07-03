// Raw API response shapes — exactly what the mock server returns.
// These are intentionally messy; normalize.ts converts them to domain types.

export interface RawAssignee {
  id: string;
  name: string;
}

export interface RawTask {
  id: string;
  title: string;
  type: string;           // may be "video" or other unknown values
  status: string;         // inconsistent casing: "in_progress", "InProgress", "QA", etc.
  assignee: RawAssignee | null;
  annotationCount: number | string; // sometimes a string
  updatedAt: number | string;       // epoch-ms number OR ISO string
  meta: Record<string, unknown>;
}

export interface RawTasksPage {
  page: number;
  pageSize: number;
  total: number;
  items: RawTask[];
}
