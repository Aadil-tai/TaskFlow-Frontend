"use client";

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";
import type { ProjectMessage } from "@/lib/types";

interface MessagesState {
  byProject: Record<string, ProjectMessage[]>;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: MessagesState = {
  byProject: {},
  status: "idle",
  error: null,
};

export const fetchProjectMessages = createAsyncThunk<ProjectMessage[], string>(
  "messages/fetchProjectMessages",
  async (projectId) => {
    const data = await api<{ messages: ProjectMessage[] }>(`/projects/${projectId}/messages`);
    return data.messages;
  },
);

export const createProjectMessage = createAsyncThunk<
  ProjectMessage,
  { projectId: string; content: string }
>("messages/createProjectMessage", async ({ projectId, content }) => {
  const data = await api<{ message: ProjectMessage }>(`/projects/${projectId}/messages`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
  return data.message;
});

const messagesSlice = createSlice({
  name: "messages",
  initialState,
  reducers: {
    messageReceived(state, action: { payload: ProjectMessage }) {
      const list = state.byProject[action.payload.projectId];
      if (list) {
        if (!list.some((m) => m.id === action.payload.id)) list.push(action.payload);
      } else {
        state.byProject[action.payload.projectId] = [action.payload];
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjectMessages.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProjectMessages.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.byProject[action.meta.arg] = action.payload;
      })
      .addCase(fetchProjectMessages.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "[ REQUEST FAILED ]";
      })
      .addCase(createProjectMessage.fulfilled, (state, action) => {
        const list = state.byProject[action.payload.projectId];
        if (list) {
          if (!list.some((m) => m.id === action.payload.id)) list.push(action.payload);
        } else {
          state.byProject[action.payload.projectId] = [action.payload];
        }
      });
  },
});

export const { messageReceived } = messagesSlice.actions;
export default messagesSlice.reducer;
