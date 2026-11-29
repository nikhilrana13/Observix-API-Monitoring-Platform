import { io } from 'socket.io-client'

let socket

export const getSocket = () => {
  if (!socket) {
    socket = io(import.meta.env.VITE_BACKEND_URL, {
      autoConnect: false,
      auth: callback => callback({ token: localStorage.getItem('token') }),
      withCredentials: true,
      transports: ['websocket']
    })
  }
  return socket
  //       if (!socket) {
  //     const backendUrl = import.meta.env.VITE_BACKEND_URL;

  //     if (!backendUrl) {
  //       console.error("Socket.IO: VITE_BACKEND_URL is missing");
  //       return null;
  //     }

  //     socket = io(backendUrl, {
  //       withCredentials: true,
  //       transports: ["websocket", "polling"],
  //       reconnection: true,
  //       reconnectionAttempts: Infinity,
  //       reconnectionDelay: 1000,
  //       reconnectionDelayMax: 5000,
  //     });

  //     socket.on("connect", () => {
  //       console.log("Socket connected:", socket.id);
  //       console.log("Transport:", socket.io.engine.transport.name);
  //     });

  //     socket.on("connect_error", (error) => {
  //       console.error("Socket connection error:", error.message);
  //     });

  //     socket.on("disconnect", (reason) => {
  //       console.warn("Socket disconnected:", reason);
  //     });
  //   }
}
