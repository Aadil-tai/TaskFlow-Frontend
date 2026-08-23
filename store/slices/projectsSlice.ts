"use client";

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";
import type { Project, ProjectWithProgress } from "@/lib/types";

interface ProjectsState {
  dashboard: ProjectWithProgress[];
  current: ProjectWithProgress | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: ProjectsState = {
  dashboard: [],
  current: null,
  status: "idle",
  error: null,
};

export const fetchDashboard = createAsyncThunk<ProjectWithProgress[]>(
  "projects/fetchDashboard",
  async () => {
    const { projects } = await api<{ projects: Project[] }>("/projects");
    return Promise.all(
      projects.map((project) =>
        api<{ project: ProjectWithProgress }>(`/projects/${project.id}`).then(
          (entry) => entry.project,
        ),
      ),
    );
  },
);

export const fetchProject = createAsyncThunk<ProjectWithProgress, string>(
  "projects/fetchProject",
  async (projectId) => {
    const data = await api<{ project: ProjectWithProgress }>(`/projects/${projectId}`);
    return data.project;
  },
);

export const createProject = createAsyncThunk<
  Project,
  { name: string; description?: string }
>("projects/createProject", async ({ name, description }) => {
  const data = await api<{ project: Project }>("/projects", {
    method: "POST",
    body: JSON.stringify({ name, ...(description ? { description } : {}) }),
  });
  return data.project;
});

const projectsSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.dashboard = action.payload;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.error.message ?? "[ REQUEST FAILED ]";
      })
      .addCase(fetchProject.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.current = null;
      })
      .addCase(fetchProject.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.current = action.payload;
      })
      .addCase(fetchProject.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "[ REQUEST FAILED ]";
      });
  },
});

export default projectsSlice.reducer;
