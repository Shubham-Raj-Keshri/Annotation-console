import {
  createSlice,
  createEntityAdapter,
  createAsyncThunk,
  PayloadAction,
} from "@reduxjs/toolkit";
import type { Task, FilterState, SortField, SortDir, TaskStatus, TaskType } from "@/app/types/domain";
import { fetchTasksPage, fetchTaskById } from "@/app/services/tasksApi";

// Entity adapter — keeps tasks normalized by id, gives us selectAll / selectById for free.
const adapter = createEntityAdapter<Task>({
  sortComparer: (a, b) => b.updatedAt - a.updatedAt,
});

interface TasksState {
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  pagination: { page: number; pageSize: number; total: number };
  filters: FilterState;
  selectedId: string | null;
  fromCache: boolean;
  unseenIds: string[]; // WS events for tasks not yet in store
}

const initialFilters: FilterState = {
  search: "",
  type: "all",
  status: "all",
  sortField: "updatedAt",
  sortDir: "desc",
};

const initialState = adapter.getInitialState<TasksState>({
  status: "idle",
  error: null,
  pagination: { page: 1, pageSize: 20, total: 0 },
  filters: initialFilters,
  selectedId: null,
  fromCache: false,
  unseenIds: [],
});

// Thunks
export const loadTasks = createAsyncThunk(
  "tasks/loadPage",
  async (params: { page: number; pageSize: number }, { rejectWithValue }) => {
    try {
      return await fetchTasksPage(params.page, params.pageSize);
    } catch (e) {
      return rejectWithValue(e instanceof Error ? e.message : "Failed to load tasks");
    }
  }
);

export const loadTaskById = createAsyncThunk(
  "tasks/loadById",
  async (id: string, { rejectWithValue }) => {
    try {
      return await fetchTaskById(id);
    } catch (e) {
      return rejectWithValue(e instanceof Error ? e.message : "Failed to load task");
    }
  }
);

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setSelectedId(state, action: PayloadAction<string | null>) {
      state.selectedId = action.payload;
    },
    setSearch(state, action: PayloadAction<string>) {
      state.filters.search = action.payload;
      state.pagination.page = 1;
    },
    setTypeFilter(state, action: PayloadAction<TaskType | "all">) {
      state.filters.type = action.payload;
      state.pagination.page = 1;
    },
    setStatusFilter(state, action: PayloadAction<TaskStatus | "all">) {
      state.filters.status = action.payload;
      state.pagination.page = 1;
    },
    setSort(state, action: PayloadAction<{ field: SortField; dir: SortDir }>) {
      state.filters.sortField = action.payload.field;
      state.filters.sortDir = action.payload.dir;
    },
    setPage(state, action: PayloadAction<number>) {
      state.pagination.page = action.payload;
    },
    setCacheFlag(state, action: PayloadAction<boolean>) {
      state.fromCache = action.payload;
    },
    // WS: update status/updatedAt for a known task, or track unseen id
    wsTaskUpdated(
      state,
      action: PayloadAction<{ id: string; status: string; updatedAt: number }>
    ) {
      const { id, status, updatedAt } = action.payload;
      const existing = state.entities[id];
      if (existing) {
        // Import normalizeStatus inline to avoid circular dep — replicate logic
        const STATUS_MAP: Record<string, Task["status"]> = {
          todo: "todo",
          in_progress: "in_progress",
          inprogress: "in_progress",
          done: "done",
          qa: "qa",
          blocked: "blocked",
        };
        const key = status.trim().toLowerCase().replace(/[^a-z_]/g, "");
        existing.status = STATUS_MAP[key] ?? "unknown";
        existing.updatedAt = updatedAt;
      } else if (!state.unseenIds.includes(id)) {
        state.unseenIds.push(id);
      }
    },
    wsTaskAssigned(
      state,
      action: PayloadAction<{ id: string; assignee: Task["assignee"] }>
    ) {
      const { id, assignee } = action.payload;
      const existing = state.entities[id];
      if (existing) {
        existing.assignee = assignee;
      }
    },
    wsAnnotationCreated(state, action: PayloadAction<{ taskId: string }>) {
      const existing = state.entities[action.payload.taskId];
      if (existing) {
        existing.annotationCount += 1;
      }
    },
    hydrateCachedTasks(state, action: PayloadAction<Task[]>) {
      adapter.setAll(state, action.payload);
      state.fromCache = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadTasks.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadTasks.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.fromCache = false;
        adapter.setAll(state, action.payload.items);
        state.pagination = {
          page: action.payload.page,
          pageSize: action.payload.pageSize,
          total: action.payload.total,
        };
      })
      .addCase(loadTasks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })
      .addCase(loadTaskById.fulfilled, (state, action) => {
        adapter.upsertOne(state, action.payload);
        // Remove from unseen once loaded
        state.unseenIds = state.unseenIds.filter((id) => id !== action.payload.id);
      });
  },
});

export const {
  setSelectedId,
  setSearch,
  setTypeFilter,
  setStatusFilter,
  setSort,
  setPage,
  setCacheFlag,
  wsTaskUpdated,
  wsTaskAssigned,
  wsAnnotationCreated,
  hydrateCachedTasks,
} = tasksSlice.actions;

export const tasksAdapter = adapter;
export default tasksSlice.reducer;
