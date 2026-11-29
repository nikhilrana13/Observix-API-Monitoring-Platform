import { Server } from "socket.io"
import jwt from "jsonwebtoken"


let io;

export const initializeSocket = (server)=>{
    io = new Server(server,{
        cors:{
       origin: process.env.FRONTEND_URL,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        },
        pingTimeout:60000,
         transports:["websocket","polling"]
    });
    io.use((socket, next) => {
        const token = socket.handshake.auth?.token
        if (typeof token !== "string" || !token) {
            return next(new Error("Authentication required"))
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)
            if (!decoded || typeof decoded !== "object" || !decoded.id) {
                return next(new Error("Invalid authentication token"))
            }
            socket.data.userId = String(decoded.id)
            return next()
        } catch {
            return next(new Error("Invalid authentication token"))
        }
    })
    // when a new socket connection is established 
    io.on("connection",(socket)=>{
        console.log(`user connected ${socket.id}`);
        const room = `user-${socket.data.userId}`
        socket.join(room)
        console.log(`User joined room: room-${room}`)
        socket.on("disconnect",()=>{
            console.log(`User disconnected:${socket.id}`);
        })
    })
    return io
}

export const getIo = ()=>{
    if (!io) {
    throw new Error("socket.io not initialized");
  }
  return io;
}

