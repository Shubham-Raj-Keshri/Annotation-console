"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { loadTasks, hydrateCachedTasks } from "@/app/features/tasks/tasksSlice";
import { selectPagination, selectSelectedId } from "@/app/selectors/taskSelectors";
import { useTaskFeed } from "@/app/hooks/useTaskFeed";
import { getCachedTasks, persistTasks } from "@/app/lib/cache";
import { selectFilteredTasks } from "@/app/selectors/taskSelectors";
import { TaskFilters } from "@/app/components/TaskFilters";
import { TaskTable } from "@/app/components/TaskTable";
import { TaskDetailPanel } from "@/app/components/TaskDetailPanel";
import { StatusChart } from "@/app/components/StatusChart";
import { ToastContainer } from "@/app/components/Toast";

export function Console() {
  const dispatch = useAppDispatch();
  const { page, pageSize } = useAppSelector(selectPagination);
  const selectedId = useAppSelector(selectSelectedId);
  const tasks = useAppSelector(selectFilteredTasks);

  // Start WebSocket feed
  useTaskFeed();

  // On mount: load cache immediately, then fetch fresh data
  useEffect(() => {
    (async () => {
      const cached = await getCachedTasks();
      if (cached && cached.length > 0) {
        dispatch(hydrateCachedTasks(cached));
      }
      dispatch(loadTasks({ page: 1, pageSize }));
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Reload when page changes
  useEffect(() => {
    dispatch(loadTasks({ page, pageSize }));
  }, [page, pageSize, dispatch]);

  // Persist to IndexedDB after each successful load (fire-and-forget)
  useEffect(() => {
    if (tasks.length > 0) {
      persistTasks(tasks);
    }
  }, [tasks]);

  const showPanel = selectedId !== null;

  return (
    <div className="flex flex-col h-screen bg-[#FAF8F5] overflow-hidden">
      {/* Header */}
      <header className="shrink-0 bg-white border-b border-[#ECE8E1] px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-[#111827] tracking-tight">
            Annotation Console
          </h1>
          <p className="text-xs text-[#6B7280] mt-0.5">Internal activity dashboard</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-[#6B7280]">Live</span>
        </div>
      </header>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: table + filters */}
        <main
          className={`flex flex-col flex-1 overflow-hidden transition-all ${
            showPanel ? "hidden md:flex" : "flex"
          }`}
        >
          {/* Filters bar */}
          <div className="shrink-0 px-4 py-3 bg-white border-b border-[#ECE8E1]">
            <TaskFilters />
          </div>

          {/* Status chart */}
          <div className="shrink-0 px-4 pt-3">
            <StatusChart />
          </div>

          {/* Table */}
          <div className="flex-1 overflow-hidden bg-white rounded-xl border border-[#ECE8E1] mx-4 my-3">
            <TaskTable />
          </div>
        </main>

        {/* Right: detail panel */}
        {showPanel && (
          <aside
            className={`
              bg-white border-l border-[#ECE8E1] flex flex-col overflow-hidden
              w-full md:w-[380px] lg:w-[420px] shrink-0
            `}
            aria-label="Task detail"
          >
            <TaskDetailPanel />
          </aside>
        )}
      </div>

      <ToastContainer />
    </div>
  );
}
