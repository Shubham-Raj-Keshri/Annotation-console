"use client";

import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { setSelectedId } from "@/app/features/tasks/tasksSlice";
import { selectSelectedTask } from "@/app/selectors/taskSelectors";
import { useStreamingSummary } from "@/app/hooks/useStreamingSummary";
import { StatusBadge, TypeBadge } from "./Badges";
import { MarkdownViewer } from "./MarkdownViewer";

function formatDate(epochMs: number): string {
  return new Date(epochMs).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 py-2 border-b border-[#ECE8E1] last:border-0">
      <span className="text-xs text-[#6B7280] w-28 shrink-0 pt-0.5">{label}</span>
      <span className="text-sm text-[#111827]">{children}</span>
    </div>
  );
}

export function TaskDetailPanel() {
  const dispatch = useAppDispatch();
  const task = useAppSelector(selectSelectedTask);
  const { content, streaming, error } = useStreamingSummary(task?.id ?? null);

  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <div className="w-12 h-12 rounded-full bg-[#ECE8E1] flex items-center justify-center mb-3 text-xl">
          📋
        </div>
        <p className="text-sm text-[#6B7280]">Select a task to view details</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b border-[#ECE8E1]">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-[#6B7280] font-mono mb-1">{task.id}</p>
          <h2 className="text-base font-semibold text-[#111827] leading-snug truncate">
            {task.title}
          </h2>
        </div>
        <button
          onClick={() => dispatch(setSelectedId(null))}
          aria-label="Close detail panel"
          className="ml-3 p-1 rounded hover:bg-[#ECE8E1] text-[#6B7280] transition-colors shrink-0"
        >
          ✕
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Metadata */}
        <section aria-label="Task metadata">
          <MetaRow label="Status">
            <StatusBadge status={task.status} />
          </MetaRow>
          <MetaRow label="Type">
            <TypeBadge type={task.type} />
          </MetaRow>
          <MetaRow label="Assignee">
            {task.assignee ? (
              <span className="flex items-center gap-1.5">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#ECE8E1] text-[#6B7280] text-xs font-medium">
                  {task.assignee.name[0]}
                </span>
                {task.assignee.name}
              </span>
            ) : (
              <span className="text-[#6B7280] italic">Unassigned</span>
            )}
          </MetaRow>
          <MetaRow label="Annotations">
            <span className="font-medium">{task.annotationCount}</span>
          </MetaRow>
          <MetaRow label="Last updated">{formatDate(task.updatedAt)}</MetaRow>
          {task.meta.priority && (
            <MetaRow label="Priority">
              <span className="capitalize">{String(task.meta.priority)}</span>
              {task.meta.note && (
                <span className="ml-2 text-[#6B7280]">— {String(task.meta.note)}</span>
              )}
            </MetaRow>
          )}
        </section>

        {/* AI Summary */}
        <section aria-label="AI summary">
          <h3 className="text-xs font-semibold text-[#6B7280] uppercase tracking-wide mb-3">
            AI Summary
            {streaming && (
              <span className="ml-2 text-blue-500 font-normal normal-case tracking-normal">
                streaming…
              </span>
            )}
          </h3>
          <MarkdownViewer content={content} streaming={streaming} error={error} />
        </section>
      </div>
    </div>
  );
}
