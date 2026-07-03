"use client";

import { useEffect, useRef, useState } from "react";
import { streamTaskSummary } from "@/app/services/tasksApi";

interface SummaryState {
  content: string;
  streaming: boolean;
  error: string | null;
}

/**
 * useStreamingSummary
 *
 * Fetches the SSE summary stream for a task id.
 * - Aborts the previous stream when taskId changes.
 * - Accumulates chunks progressively so the UI renders as data arrives.
 * - Resets state on each new taskId so stale content never bleeds through.
 */
export function useStreamingSummary(taskId: string | null): SummaryState {
  const [state, setState] = useState<SummaryState>({
    content: "",
    streaming: false,
    error: null,
  });
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!taskId) {
      setState({ content: "", streaming: false, error: null });
      return;
    }

    // Abort any in-flight stream before starting a new one.
    controllerRef.current?.abort();

    setState({ content: "", streaming: true, error: null });

    const controller = streamTaskSummary(
      taskId,
      (chunk) => {
        setState((prev) => ({ ...prev, content: prev.content + chunk }));
      },
      () => {
        setState((prev) => ({ ...prev, streaming: false }));
      },
      (err) => {
        setState({ content: "", streaming: false, error: err.message });
      }
    );

    controllerRef.current = controller;

    return () => {
      controller.abort();
    };
  }, [taskId]);

  return state;
}
