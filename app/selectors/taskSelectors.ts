import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/app/store/store";
import { tasksAdapter } from "@/app/features/tasks/tasksSlice";
import type { Task } from "@/app/types/domain";

const adapterSelectors = tasksAdapter.getSelectors<RootState>((s) => s.tasks);

export const selectAllTasks = adapterSelectors.selectAll;
export const selectTaskById = adapterSelectors.selectById;
export const selectTaskIds = adapterSelectors.selectIds;

export const selectFilters = (s: RootState) => s.tasks.filters;
export const selectPagination = (s: RootState) => s.tasks.pagination;
export const selectTasksStatus = (s: RootState) => s.tasks.status;
export const selectTasksError = (s: RootState) => s.tasks.error;
export const selectSelectedId = (s: RootState) => s.tasks.selectedId;
export const selectFromCache = (s: RootState) => s.tasks.fromCache;
export const selectUnseenIds = (s: RootState) => s.tasks.unseenIds;

// Filtered + sorted view — memoized so components don't rerender on unrelated state changes.
export const selectFilteredTasks = createSelector(
  [selectAllTasks, selectFilters],
  (tasks, filters): Task[] => {
    let result = tasks;

    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          (t.assignee?.name.toLowerCase().includes(q) ?? false)
      );
    }

    if (filters.type !== "all") {
      result = result.filter((t) => t.type === filters.type);
    }

    if (filters.status !== "all") {
      result = result.filter((t) => t.status === filters.status);
    }

    const dir = filters.sortDir === "asc" ? 1 : -1;
    result = [...result].sort((a, b) => {
      const av = a[filters.sortField];
      const bv = b[filters.sortField];
      return (av < bv ? -1 : av > bv ? 1 : 0) * dir;
    });

    return result;
  }
);

export const selectSelectedTask = createSelector(
  [selectAllTasks, selectSelectedId],
  (tasks, id) => (id ? tasks.find((t) => t.id === id) ?? null : null)
);

// Derived metric: count per status
export const selectStatusCounts = createSelector([selectAllTasks], (tasks) => {
  const counts: Record<string, number> = {};
  for (const t of tasks) {
    counts[t.status] = (counts[t.status] ?? 0) + 1;
  }
  return counts;
});
