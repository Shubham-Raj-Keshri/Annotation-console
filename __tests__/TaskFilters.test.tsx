/**
 * @jest-environment jsdom
 */
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import tasksReducer, { hydrateCachedTasks } from "@/app/features/tasks/tasksSlice";
import { TaskFilters } from "@/app/components/TaskFilters";
import { TaskTable } from "@/app/components/TaskTable";
import type { Task } from "@/app/types/domain";

const sampleTasks: Task[] = [
  {
    id: "t1",
    title: "Image task one",
    type: "image",
    status: "in_progress",
    assignee: { id: "u1", name: "Asha" },
    annotationCount: 5,
    updatedAt: 1000,
    meta: {},
  },
  {
    id: "t2",
    title: "Audio task two",
    type: "audio",
    status: "done",
    assignee: null,
    annotationCount: 2,
    updatedAt: 2000,
    meta: {},
  },
  {
    id: "t3",
    title: "Text task three",
    type: "text",
    status: "todo",
    assignee: { id: "u2", name: "Ben" },
    annotationCount: 8,
    updatedAt: 3000,
    meta: {},
  },
];

function makeStore() {
  const store = configureStore({ reducer: { tasks: tasksReducer } });
  store.dispatch(hydrateCachedTasks(sampleTasks));
  // Mark as succeeded so table renders
  store.dispatch({ type: "tasks/loadPage/fulfilled", payload: { page: 1, pageSize: 20, total: 3, items: sampleTasks } });
  return store;
}

function renderWithStore(ui: React.ReactElement) {
  const store = makeStore();
  return {
    ...render(<Provider store={store}>{ui}</Provider>),
    store,
  };
}

describe("TaskFilters + TaskTable integration", () => {
  it("renders all tasks initially", () => {
    renderWithStore(
      <>
        <TaskFilters />
        <TaskTable />
      </>
    );
    expect(screen.getByText("Image task one")).toBeInTheDocument();
    expect(screen.getByText("Audio task two")).toBeInTheDocument();
    expect(screen.getByText("Text task three")).toBeInTheDocument();
  });

  it("filters visible rows when search input changes", () => {
    renderWithStore(
      <>
        <TaskFilters />
        <TaskTable />
      </>
    );
    const searchInput = screen.getByPlaceholderText("Search tasks…");
    fireEvent.change(searchInput, { target: { value: "audio" } });

    expect(screen.queryByText("Image task one")).not.toBeInTheDocument();
    expect(screen.getByText("Audio task two")).toBeInTheDocument();
    expect(screen.queryByText("Text task three")).not.toBeInTheDocument();
  });

  it("shows empty state when search matches nothing", () => {
    renderWithStore(
      <>
        <TaskFilters />
        <TaskTable />
      </>
    );
    const searchInput = screen.getByPlaceholderText("Search tasks…");
    fireEvent.change(searchInput, { target: { value: "zzznomatch" } });

    expect(screen.getByText("No tasks found")).toBeInTheDocument();
  });

  it("filters by type dropdown", () => {
    renderWithStore(
      <>
        <TaskFilters />
        <TaskTable />
      </>
    );
    const typeSelect = screen.getByLabelText("Filter by type");
    fireEvent.change(typeSelect, { target: { value: "text" } });

    expect(screen.queryByText("Image task one")).not.toBeInTheDocument();
    expect(screen.queryByText("Audio task two")).not.toBeInTheDocument();
    expect(screen.getByText("Text task three")).toBeInTheDocument();
  });
});
