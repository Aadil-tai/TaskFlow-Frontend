"use client";

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";
import type { DeadlineChange, Priority, Status, Task } from "@/lib/types";

export type TaskDraft = {
  projectId: string;
  title: string;
  description?: string;
  priority: Priority;
  deadline: string;
  assignedTo?: string | null;
};

export type TaskPatch = {
  id: string;
  title?: string;
  description?: string | null;
  priority?: Priority;
  deadline?: string;
  assignedTo?: string | null;
};

interface TasksState {
  byProject: Record<string, Task[]>;
  all: Task[];
  current: Task | null;
  history: DeadlineChange[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: TasksState = {
  byProject: {},
  all: [],
  current: null,
  history: [],
  status: "idle",
  error: null,
};

export const fetchTasks = createAsyncThunk<Task[], string | undefined>(
  "tasks/fetchTasks",
  async (projectId) => {
    const query = projectId ? `?projectId=${projectId}` : "";
    const data = await api<{ tasks: Task[] }>(`/tasks${query}`);
    return data.tasks;
  },
);

export const fetchTask = createAsyncThunk<Task, string>(
  "tasks/fetchTask",
  async (taskId) => {
    const data = await api<{ task: Task }>(`/tasks/${taskId}`);
    return data.task;
  },
);

export const createTask = createAsyncThunk<Task, TaskDraft>(
  "tasks/createTask",
  async (draft) => {
    const data = await api<{ task: Task }>("/tasks", {
      method: "POST",
      body: JSON.stringify({
        ...draft,
        ...(draft.assignedTo ? { assignedTo: draft.assignedTo } : {}),
      }),
    });
    return data.task;
  },
);

export const updateTask = createAsyncThunk<Task, TaskPatch>(
  "tasks/updateTask",
  async ({ id, ...patch }) => {
    const data = await api<{ task: Task }>(`/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    return data.task;
  },
);

export const updateTaskStatus = createAsyncThunk<
  Task,
  { id: string; status: Status }
>("tasks/updateTaskStatus", async ({ id, status }) => {
  const data = await api<{ task: Task }>(`/tasks/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return data.task;
});

export const deleteTask = createAsyncThunk<string, string>(
  "tasks/deleteTask",
  async (id) => {
    await api(`/tasks/${id}`, { method: "DELETE" });
    return id;
  },
);

export const fetchDeadlineHistory = createAsyncThunk<DeadlineChange[], string>(
  "tasks/fetchDeadlineHistory",
  async (taskId) => {
    const data = await api<{ history: DeadlineChange[] }>(
      `/tasks/${taskId}/deadline-history`,
    );
    return data.history;
  },
);

function replaceTask(list: Task[], updated: Task) {
  return list.map((task) => (task.id === updated.id ? updated : task));
}

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.all = action.payload;
        const projectId = action.meta.arg;
        if (projectId) {
          state.byProject[projectId] = action.payload;
        }
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "[ REQUEST FAILED ]";
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.all.unshift(action.payload);
        const list = state.byProject[action.payload.projectId];
        if (list) {
          list.unshift(action.payload);
        }
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.all = replaceTask(state.all, action.payload);
        state.current =
          state.current?.id === action.payload.id ? action.payload : state.current;
        const list = state.byProject[action.payload.projectId];
        if (list) {
          state.byProject[action.payload.projectId] = replaceTask(list, action.payload);
        }
      })
      .addCase(updateTaskStatus.fulfilled, (state, action) => {
        state.all = replaceTask(state.all, action.payload);
        state.current =
          state.current?.id === action.payload.id ? action.payload : state.current;
        const list = state.byProject[action.payload.projectId];
        if (list) {
          state.byProject[action.payload.projectId] = replaceTask(list, action.payload);
        }
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.all = state.all.filter((task) => task.id !== action.payload);
        Object.keys(state.byProject).forEach((key) => {
          state.byProject[key] = state.byProject[key].filter(
            (task) => task.id !== action.payload,
          );
        });
      })
      .addCase(fetchTask.fulfilled, (state, action) => {
        state.current = action.payload;
      })
      .addCase(fetchDeadlineHistory.fulfilled, (state, action) => {
        state.history = action.payload;
      });
  },
});

export default tasksSlice.reducer;
