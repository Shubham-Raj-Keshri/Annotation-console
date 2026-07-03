"use client";

import { useAppSelector } from "@/app/store/hooks";
import { selectStatusCounts } from "@/app/selectors/taskSelectors";
import type { TaskStatus } from "@/app/types/domain";

const STATUS_COLORS: Record<TaskStatus, string> = {
  todo: "bg-slate-300",
  in_progress: "bg-blue-400",
  done: "bg-green-400",
  qa: "bg-purple-400",
  blocked: "bg-red-400",
  unknown: "bg-gray-300",
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
  qa: "QA",
  blocked: "Blocked",
  unknown: "Unknown",
};

export function StatusChart() {
  const counts = useAppSelector(selectStatusCounts);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return null;

  return (
    <div className="p-4 bg-white rounded-xl border border-[#ECE8E1]">
      <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wide mb-3">
        Tasks by Status
      </p>
      {/* Bar chart */}
      <div className="flex h-2 rounded-full overflow-hidden gap-px mb-3">
        {(Object.entries(counts) as [TaskStatus, number][]).map(([status, count]) => (
          <div
            key={status}
            className={`${STATUS_COLORS[status]} transition-all`}
            style={{ width: `${(count / total) * 100}%` }}
            title={`${STATUS_LABELS[status]}: ${count}`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {(Object.entries(counts) as [TaskStatus, number][]).map(([status, count]) => (
          <div key={status} className="flex items-center gap-1.5 text-xs text-[#6B7280]">
            <span className={`w-2 h-2 rounded-full ${STATUS_COLORS[status]}`} />
            {STATUS_LABELS[status]}: <span className="font-medium text-[#111827]">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
