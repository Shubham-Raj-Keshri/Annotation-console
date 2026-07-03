"use client";

import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import {
  setSearch,
  setTypeFilter,
  setStatusFilter,
  setSort,
} from "@/app/features/tasks/tasksSlice";
import { selectFilters } from "@/app/selectors/taskSelectors";
import type { TaskType, TaskStatus, SortField, SortDir } from "@/app/types/domain";

const TASK_TYPES: Array<TaskType | "all"> = ["all", "image", "audio", "text", "unknown"];
const TASK_STATUSES: Array<TaskStatus | "all"> = [
  "all", "todo", "in_progress", "done", "qa", "blocked", "unknown",
];

export function TaskFilters() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectFilters);

  return (
    <div className="flex flex-wrap gap-3 items-center">
      {/* Search */}
      <input
        type="search"
        placeholder="Search tasks…"
        value={filters.search}
        onChange={(e) => dispatch(setSearch(e.target.value))}
        aria-label="Search tasks"
        className="h-8 px-3 text-sm rounded-lg border border-[#ECE8E1] bg-white text-[#111827] placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-blue-200 w-48"
      />

      {/* Type filter */}
      <select
        value={filters.type}
        onChange={(e) => dispatch(setTypeFilter(e.target.value as TaskType | "all"))}
        aria-label="Filter by type"
        className="h-8 px-2 text-sm rounded-lg border border-[#ECE8E1] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-blue-200"
      >
        {TASK_TYPES.map((t) => (
          <option key={t} value={t}>
            {t === "all" ? "All types" : t.charAt(0).toUpperCase() + t.slice(1)}
          </option>
        ))}
      </select>

      {/* Status filter */}
      <select
        value={filters.status}
        onChange={(e) => dispatch(setStatusFilter(e.target.value as TaskStatus | "all"))}
        aria-label="Filter by status"
        className="h-8 px-2 text-sm rounded-lg border border-[#ECE8E1] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-blue-200"
      >
        {TASK_STATUSES.map((s) => (
          <option key={s} value={s}>
            {s === "all" ? "All statuses" : s.replace("_", " ")}
          </option>
        ))}
      </select>

      {/* Sort */}
      <select
        value={`${filters.sortField}:${filters.sortDir}`}
        onChange={(e) => {
          const [field, dir] = e.target.value.split(":") as [SortField, SortDir];
          dispatch(setSort({ field, dir }));
        }}
        aria-label="Sort tasks"
        className="h-8 px-2 text-sm rounded-lg border border-[#ECE8E1] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-blue-200"
      >
        <option value="updatedAt:desc">Newest first</option>
        <option value="updatedAt:asc">Oldest first</option>
        <option value="annotationCount:desc">Most annotations</option>
        <option value="annotationCount:asc">Fewest annotations</option>
      </select>
    </div>
  );
}
