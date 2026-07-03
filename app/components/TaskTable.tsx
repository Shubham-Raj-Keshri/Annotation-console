"use client";

import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { setSelectedId } from "@/app/features/tasks/tasksSlice";
import {
  selectFilteredTasks,
  selectTasksStatus,
  selectTasksError,
  selectSelectedId,
  selectFromCache,
} from "@/app/selectors/taskSelectors";
import { StatusBadge, TypeBadge } from "./Badges";
import { TableSkeleton } from "./Skeleton";
import { Pagination } from "./Pagination";
import type { Task } from "@/app/types/domain";

function formatRelativeTime(epochMs: number): string {
  const diff = Date.now() - epochMs;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#ECE8E1] text-[#6B7280] text-xs font-medium">
      {initials}
    </span>
  );
}

function TaskRow({ task, selected }: { task: Task; selected: boolean }) {
  const dispatch = useAppDispatch();

  return (
    <tr
      onClick={() => dispatch(setSelectedId(task.id))}
      role="row"
      aria-selected={selected}
      className={`cursor-pointer transition-colors border-b border-[#ECE8E1] last:border-0 ${
        selected ? "bg-blue-50" : "hover:bg-[#FAF8F5]"
      }`}
    >
      <td className="px-4 py-3 text-xs text-[#6B7280] font-mono">{task.id}</td>
      <td className="px-4 py-3 text-sm text-[#111827] font-medium max-w-[200px] truncate">
        {task.title}
      </td>
      <td className="px-4 py-3">
        <TypeBadge type={task.type} />
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={task.status} />
      </td>
      <td className="px-4 py-3 text-sm text-[#6B7280]">
        {task.assignee ? (
          <span className="flex items-center gap-1.5">
            <Avatar name={task.assignee.name} />
            <span className="hidden sm:inline">{task.assignee.name}</span>
          </span>
        ) : (
          <span className="text-[#6B7280] italic text-xs">Unassigned</span>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-[#6B7280] text-right">
        {task.annotationCount}
      </td>
      <td className="px-4 py-3 text-xs text-[#6B7280] text-right whitespace-nowrap">
        {formatRelativeTime(task.updatedAt)}
      </td>
    </tr>
  );
}

export function TaskTable() {
  const tasks = useAppSelector(selectFilteredTasks);
  const status = useAppSelector(selectTasksStatus);
  const error = useAppSelector(selectTasksError);
  const selectedId = useAppSelector(selectSelectedId);
  const fromCache = useAppSelector(selectFromCache);

  if (status === "loading" && tasks.length === 0) {
    return <TableSkeleton />;
  }

  if (status === "failed" && tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-[#111827] font-medium mb-1">Failed to load tasks</p>
        <p className="text-sm text-[#6B7280]">{error}</p>
      </div>
    );
  }

  if (status === "succeeded" && tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-[#111827] font-medium mb-1">No tasks found</p>
        <p className="text-sm text-[#6B7280]">Try adjusting your filters or search.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {fromCache && (
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-100 text-xs text-amber-700 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
          Showing cached data — refreshing…
        </div>
      )}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left" role="grid" aria-label="Tasks">
          <thead className="sticky top-0 bg-white border-b border-[#ECE8E1] z-10">
            <tr>
              <th className="px-4 py-3 text-xs font-medium text-[#6B7280] uppercase tracking-wide">ID</th>
              <th className="px-4 py-3 text-xs font-medium text-[#6B7280] uppercase tracking-wide">Title</th>
              <th className="px-4 py-3 text-xs font-medium text-[#6B7280] uppercase tracking-wide">Type</th>
              <th className="px-4 py-3 text-xs font-medium text-[#6B7280] uppercase tracking-wide">Status</th>
              <th className="px-4 py-3 text-xs font-medium text-[#6B7280] uppercase tracking-wide">Assignee</th>
              <th className="px-4 py-3 text-xs font-medium text-[#6B7280] uppercase tracking-wide text-right">Annotations</th>
              <th className="px-4 py-3 text-xs font-medium text-[#6B7280] uppercase tracking-wide text-right">Updated</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <TaskRow key={task.id} task={task} selected={task.id === selectedId} />
            ))}
          </tbody>
        </table>
      </div>
      <Pagination />
    </div>
  );
}
