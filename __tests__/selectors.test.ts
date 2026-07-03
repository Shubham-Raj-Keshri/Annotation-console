import { configureStore } from "@reduxjs/toolkit";
import tasksReducer, { hydrateCachedTasks } from "@/app/features/tasks/tasksSlice";
import {
  selectFilteredTasks,
  selectStatusCounts,
  selectSelectedTask,
} from "@/app/selectors/taskSelectors";
import type { Task } from "@/app/types/domain";
import type { RootState } from "@/app/store/store";

function makeStore(tasks: Task[] = []) {
  const store = configureStore({ reducer: { tasks: tasksReducer } });
  if (tasks.length) store.dispatch(hydrateCachedTasks(tasks));
  return store;
}

const sampleTasks: Task[] = [
  {
    id: "t1",
    title: "Image task",
    type: "image",
    status: "in_progress",
    assignee: { id: "u1", name: "Asha" },
    annotationCount: 5,
    updatedAt: 1000,
    meta: {},
  },
  {
    id: "t2",
    title: "Audio task",
    type: "audio",
    status: "done",
    assignee: null,
    annotationCount: 2,
    updatedAt: 2000,
    meta: {},
  },
  {
    id: "t3",
    title: "Text task",
    type: "text",
    status: "todo",
    assignee: { id: "u2", name: "Ben" },
    annotationCount: 8,
    updatedAt: 3000,
    meta: {},
  },
];

describe("selectFilteredTasks", () => {
  it("returns all tasks when no filters applied", () => {
    const store = makeStore(sampleTasks);
    const result = selectFilteredTasks(store.getState() as RootState);
    expect(result).toHaveLength(3);
  });

  it("filters by type", () => {
    const store = makeStore(sampleTasks);
    store.dispatch({ type: "tasks/setTypeFilter", payload: "image" });
    const result = selectFilteredTasks(store.getState() as RootState);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t1");
  });

  it("filters by status", () => {
    const store = makeStore(sampleTasks);
    store.dispatch({ type: "tasks/setStatusFilter", payload: "done" });
    const result = selectFilteredTasks(store.getState() as RootState);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t2");
  });

  it("filters by search query (title match)", () => {
    const store = makeStore(sampleTasks);
    store.dispatch({ type: "tasks/setSearch", payload: "audio" });
    const result = selectFilteredTasks(store.getState() as RootState);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t2");
  });

  it("filters by search query (assignee name match)", () => {
    const store = makeStore(sampleTasks);
    store.dispatch({ type: "tasks/setSearch", payload: "asha" });
    const result = selectFilteredTasks(store.getState() as RootState);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t1");
  });

  it("sorts by annotationCount desc", () => {
    const store = makeStore(sampleTasks);
    store.dispatch({ type: "tasks/setSort", payload: { field: "annotationCount", dir: "desc" } });
    const result = selectFilteredTasks(store.getState() as RootState);
    expect(result[0].annotationCount).toBe(8);
    expect(result[2].annotationCount).toBe(2);
  });

  it("returns empty array when no tasks match", () => {
    const store = makeStore(sampleTasks);
    store.dispatch({ type: "tasks/setSearch", payload: "zzznomatch" });
    const result = selectFilteredTasks(store.getState() as RootState);
    expect(result).toHaveLength(0);
  });
});

describe("selectStatusCounts", () => {
  it("counts tasks per status correctly", () => {
    const store = makeStore(sampleTasks);
    const counts = selectStatusCounts(store.getState() as RootState);
    expect(counts["in_progress"]).toBe(1);
    expect(counts["done"]).toBe(1);
    expect(counts["todo"]).toBe(1);
  });
});

describe("selectSelectedTask", () => {
  it("returns null when no task selected", () => {
    const store = makeStore(sampleTasks);
    const result = selectSelectedTask(store.getState() as RootState);
    expect(result).toBeNull();
  });

  it("returns the selected task", () => {
    const store = makeStore(sampleTasks);
    store.dispatch({ type: "tasks/setSelectedId", payload: "t2" });
    const result = selectSelectedTask(store.getState() as RootState);
    expect(result?.id).toBe("t2");
  });
});
