"use client";

import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { setPage } from "@/app/features/tasks/tasksSlice";
import { selectPagination } from "@/app/selectors/taskSelectors";

export function Pagination() {
  const dispatch = useAppDispatch();
  const { page, pageSize, total } = useAppSelector(selectPagination);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-[#ECE8E1]">
      <p className="text-sm text-[#6B7280]">
        Page {page} of {totalPages} &mdash; {total} tasks
      </p>
      <div className="flex gap-1">
        <button
          onClick={() => dispatch(setPage(page - 1))}
          disabled={page <= 1}
          aria-label="Previous page"
          className="px-3 py-1 text-sm rounded-lg border border-[#ECE8E1] disabled:opacity-40 hover:bg-[#FAF8F5] transition-colors"
        >
          ←
        </button>
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          // Show pages around current
          let p = page - 2 + i;
          if (p < 1) p = i + 1;
          if (p > totalPages) p = totalPages - (4 - i);
          if (p < 1) return null;
          return (
            <button
              key={p}
              onClick={() => dispatch(setPage(p))}
              aria-label={`Page ${p}`}
              aria-current={p === page ? "page" : undefined}
              className={`px-3 py-1 text-sm rounded-lg border transition-colors ${
                p === page
                  ? "bg-[#111827] text-white border-[#111827]"
                  : "border-[#ECE8E1] hover:bg-[#FAF8F5]"
              }`}
            >
              {p}
            </button>
          );
        })}
        <button
          onClick={() => dispatch(setPage(page + 1))}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="px-3 py-1 text-sm rounded-lg border border-[#ECE8E1] disabled:opacity-40 hover:bg-[#FAF8F5] transition-colors"
        >
          →
        </button>
      </div>
    </div>
  );
}
