"use client";

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/lib/api";
import type { Role, User } from "@/lib/types";

interface UsersState {
  active: User[];
  deleted: User[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: UsersState = {
  active: [],
  deleted: [],
  status: "idle",
  error: null,
};

export const fetchUsers = createAsyncThunk<User[]>("users/fetchUsers", async () => {
  const data = await api<{ users: User[] }>("/users");
  return data.users;
});

export const fetchDeletedUsers = createAsyncThunk<User[]>(
  "users/fetchDeletedUsers",
  async () => {
    const data = await api<{ users: User[] }>("/users/deleted");
    return data.users;
  },
);

export const createUser = createAsyncThunk<
  User,
  { name: string; email: string; password: string; role: Role }
>("users/createUser", async (payload) => {
  const data = await api<{ user: User }>("/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.user;
});

export const changeUserRole = createAsyncThunk<User, { id: string; role: Role }>(
  "users/changeUserRole",
  async ({ id, role }) => {
    const data = await api<{ user: User }>(`/users/${id}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
    return data.user;
  },
);

export const deleteUser = createAsyncThunk<string, string>(
  "users/deleteUser",
  async (id) => {
    await api(`/users/${id}`, { method: "DELETE" });
    return id;
  },
);

export const restoreUser = createAsyncThunk<User, string>(
  "users/restoreUser",
  async (id) => {
    const data = await api<{ user: User }>(`/users/${id}/restore`, {
      method: "PATCH",
    });
    return data.user;
  },
);

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.active = action.payload;
        state.error = null;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "[ REQUEST FAILED ]";
      })
      .addCase(fetchDeletedUsers.fulfilled, (state, action) => {
        state.deleted = action.payload;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.active.unshift(action.payload);
      })
      .addCase(changeUserRole.fulfilled, (state, action) => {
        state.active = state.active.map((user) =>
          user.id === action.payload.id ? { ...user, role: action.payload.role } : user,
        );
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        const removed = state.active.find((user) => user.id === action.payload);
        state.active = state.active.filter((user) => user.id !== action.payload);
        if (removed) {
          state.deleted.unshift({ ...removed, deletedAt: new Date().toISOString() });
        }
      })
      .addCase(restoreUser.fulfilled, (state, action) => {
        state.deleted = state.deleted.filter((user) => user.id !== action.payload.id);
        if (!state.active.some((user) => user.id === action.payload.id)) {
          state.active.unshift(action.payload);
        }
      });
  },
});

export default usersSlice.reducer;
