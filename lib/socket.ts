import { io, type Socket } from "socket.io-client";
import { API_URL, getAccessToken } from "./api";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (socket) return socket;

  const baseUrl = API_URL.replace(/\/api$/, "");
  socket = io(baseUrl, {
    autoConnect: false,
    auth: { token: getAccessToken() },
  });

  return socket;
}
