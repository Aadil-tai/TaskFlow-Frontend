"use client";

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";
import type { TaskComment } from "@/lib/types";

interface CommentsState {
  byTask: Record<string, TaskComment[]>;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: CommentsState = {
  byTask: {},
  status: "idle",
  error: null,
};

export const fetchComments = createAsyncThunk<TaskComment[], string>(
  "comments/fetchComments",
  async (taskId) => {
    const data = await api<{ comments: TaskComment[] }>(`/tasks/${taskId}/comments`);
    return data.comments;
  },
);

export const addComment = createAsyncThunk<
  TaskComment,
  { taskId: string; content: string }
>("comments/addComment", async ({ taskId, content }) => {
  const data = await api<{ comment: TaskComment }>(`/tasks/${taskId}/comments`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
  return data.comment;
});

const commentsSlice = createSlice({
  name: "comments",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchComments.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.byTask[action.meta.arg] = action.payload;
      })
      .addCase(fetchComments.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "[ REQUEST FAILED ]";
      })
      .addCase(addComment.fulfilled, (state, action) => {
        const taskId = action.payload.taskId;
        const list = state.byTask[taskId];
        if (list) {
          list.push(action.payload);
        }
      });
  },
});

export default commentsSlice.reducer;
