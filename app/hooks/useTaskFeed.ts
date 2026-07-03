"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch } from "@/app/store/hooks";
import {
  wsTaskUpdated,
  wsTaskAssigned,
  wsAnnotationCreated,
} from "@/app/features/tasks/tasksSlice";
import { showToast } from "@/app/components/Toast";
import type { WsEvent } from "@/app/types/domain";

const WS_BASE =
  (process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000").replace(
    /^http/,
    "ws"
  );

const RECONNECT_DELAY_MS = 3000;

export function useTaskFeed() {
  const dispatch = useAppDispatch();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unmounted = useRef(false);

  useEffect(() => {
    unmounted.current = false;

    function connect() {
      if (unmounted.current) return;

      const ws = new WebSocket(`${WS_BASE}/ws`);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        let msg: WsEvent;
        try {
          msg = JSON.parse(event.data as string) as WsEvent;
        } catch {
          return;
        }

        switch (msg.kind) {
          case "task.updated":
            dispatch(wsTaskUpdated(msg.payload));
            break;
          case "task.assigned":
            dispatch(wsTaskAssigned(msg.payload));
            if (msg.payload.assignee) {
              showToast(
                `Task ${msg.payload.id} assigned to ${msg.payload.assignee.name}`,
                "info"
              );
            }
            break;
          case "annotation.created":
            dispatch(wsAnnotationCreated({ taskId: msg.payload.taskId }));
            break;
        }
      };

      ws.onclose = () => {
        if (unmounted.current) return;
        reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY_MS);
      };

      ws.onerror = () => {
        ws.close();
      };
    }

    connect();

    return () => {
      unmounted.current = true;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [dispatch]);
}
