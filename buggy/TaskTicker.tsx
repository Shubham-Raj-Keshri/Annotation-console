import React, { useEffect, useRef, useState } from "react";

type Task = { id: string; title: string; updatedAt: number };

export function TaskTicker({ apiBase }: { apiBase: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  // Bug A fix: stale closure — tick never increments because the effect captures
  // the initial value of tick (0) and never re-runs (empty dep array).
  // Fix: use the functional updater form so we never read tick from the closure.
  useEffect(() => {
    const id = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Bug B fix 1: missing guard — fetches with selectedId=null on mount, producing
  // a request to /api/tasks/null. Guard against null before fetching.
  // Bug B fix 2: missing AbortController — switching selection rapidly fires
  // multiple concurrent fetches; the last one to resolve wins, causing stale data.
  // Fix: abort the previous fetch when selectedId changes.
  useEffect(() => {
    if (!selectedId) return;

    const controller = new AbortController();

    fetch(`${apiBase}/api/tasks/${selectedId}`, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status}`);
        return r.json() as Promise<Task>;
      })
      .then((t) => {
        // Bug C fix: mutating state directly — prev.push(t) mutates the existing
        // array reference so React sees the same reference and skips the re-render.
        // Fix: return a new array with the spread operator.
        setTasks((prev) => [...prev, t]);
      })
      .catch(() => {
        // AbortError from cleanup is expected; other errors are silently ignored
        // here but could be surfaced via an error state in a real app.
      });

    return () => controller.abort();
  }, [selectedId, apiBase]);

  // Bug D fix: sorting in-place — Array.sort mutates the original array, which
  // means tasks state is silently mutated on every render, causing subtle bugs
  // (e.g. the original insertion order is lost, and React may not detect the change).
  // Fix: sort a shallow copy with [...tasks].sort(...)
  const sorted = [...tasks].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <ul>
      {sorted.map((t) => (
        // Bug E fix: using array index as key — when the list is re-sorted the
        // keys no longer correspond to the same items, causing React to reuse
        // the wrong DOM nodes. Fix: use the stable task id as key.
        <li key={t.id} onClick={() => setSelectedId(t.id)}>
          {t.title} (updated {Math.floor((Date.now() - t.updatedAt) / 1000)}s ago)
        </li>
      ))}
    </ul>
  );
}
