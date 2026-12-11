"use client";

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";
import type { Project, ProjectMember, ProjectWithProgress } from "@/lib/types";

interface ProjectsState {
  dashboard: ProjectWithProgress[];
  current: ProjectWithProgress | null;
  members: ProjectMember[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: ProjectsState = {
  dashboard: [],
  current: null,
  members: [],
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

//added redux asyncthunk an action for the missing add member to project feature
export const addProjectMember = createAsyncThunk<void,{projectId:string ; userId:string}>("projects/addProjectMember",async ({projectId,userId})=>{
  await api(`/projects/${projectId}/members`,{
    method : "POST",
    body:JSON.stringify({userId}),
  })
})

export const fetchProjectMembers = createAsyncThunk<ProjectMember[], string>(
  "projects/fetchProjectMembers",
  async (projectId) => {
    const data = await api<{ members: ProjectMember[] }>(`/projects/${projectId}/members`);
    return data.members;
  },
);

//so it can be use in page.tsx for projects to add member ^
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
      })
      .addCase(fetchProjectMembers.fulfilled, (state, action) => {
        state.members = action.payload;
      })
      .addCase(addProjectMember.fulfilled, () => {});
  },
});

export default projectsSlice.reducer;
