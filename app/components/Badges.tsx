import type { TaskStatus, TaskType } from "@/app/types/domain";

const STATUS_STYLES: Record<TaskStatus, string> = {
  todo: "bg-slate-100 text-slate-600",
  in_progress: "bg-blue-50 text-blue-700",
  done: "bg-green-50 text-green-700",
  qa: "bg-purple-50 text-purple-700",
  blocked: "bg-red-50 text-red-700",
  unknown: "bg-gray-100 text-gray-500",
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
  qa: "QA",
  blocked: "Blocked",
  unknown: "Unknown",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

const TYPE_STYLES: Record<TaskType, string> = {
  image: "bg-amber-50 text-amber-700",
  audio: "bg-teal-50 text-teal-700",
  text: "bg-indigo-50 text-indigo-700",
  unknown: "bg-gray-100 text-gray-500",
};

const TYPE_ICONS: Record<TaskType, string> = {
  image: "🖼",
  audio: "🎵",
  text: "📝",
  unknown: "❓",
};

export function TypeBadge({ type }: { type: TaskType }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${TYPE_STYLES[type]}`}
    >
      <span>{TYPE_ICONS[type]}</span>
      <span className="capitalize">{type}</span>
    </span>
  );
}
