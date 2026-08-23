"use client";

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api, API_URL, getAccessToken, setAccessToken, tryRefresh } from "@/lib/api";
import type { User } from "@/lib/types";

const USER_KEY = "taskflow.user";
const LOGGED_OUT_KEY = "taskflow.loggedOut";

interface AuthState {
  user: User | null;
  initializing: boolean;
}

const initialState: AuthState = {
  user: null,
  initializing: true,
};

export const restoreSession = createAsyncThunk<AuthState["user"]>(
  "auth/restoreSession",
  async () => {
    if (localStorage.getItem(LOGGED_OUT_KEY) === "1") {
      return null;
    }

    const cached = sessionStorage.getItem(USER_KEY);
    if (!cached) return null;

    let cachedUser: User;
    try {
      cachedUser = JSON.parse(cached) as User;
    } catch {
      sessionStorage.removeItem(USER_KEY);
      return null;
    }

    const refreshed = await tryRefresh();
    if (!refreshed) {
      sessionStorage.removeItem(USER_KEY);
      return null;
    }

    return cachedUser;
  },
);

export const loginUser = createAsyncThunk<
  User,
  { email: string; password: string }
>("auth/loginUser", async ({ email, password }) => {
  const data = await api<{ accessToken: string; user: User }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  localStorage.removeItem(LOGGED_OUT_KEY);
  setAccessToken(data.accessToken);
  sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));
  return data.user;
});

export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  setAccessToken(null);
  sessionStorage.removeItem(USER_KEY);
  localStorage.setItem(LOGGED_OUT_KEY, "1");
});

export const uploadAvatar = createAsyncThunk<User, File>(
  "auth/uploadAvatar",
  async (file) => {
    const formData = new FormData();
    formData.append("avatar", file);

    const token = getAccessToken();
    const res = await fetch(`${API_URL}/users/me/avatar`, {
      method: "POST",
      credentials: "include",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { message?: string } | null;
      throw new Error(data?.message || `Upload failed (${res.status})`);
    }

    const data = (await res.json()) as { user: User };
    sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data.user;
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initializing = false;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.initializing = false;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      })
      .addCase(uploadAvatar.fulfilled, (state, action) => {
        state.user = action.payload;
      });
  },
});

export default authSlice.reducer;
