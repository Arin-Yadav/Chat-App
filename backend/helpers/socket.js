import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Server } from "socket.io";
import Message from "../models/messages.models.js";
import registerPresence from "./presence.js";

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  });

  io.engine.use(cookieParser());
  io.use((socket, next) => {
    try {
      const token = socket.request.cookies?.["access-token"];
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (typeof payload === "string" || !payload.id) {
        return next(new Error("Unauthorized"));
      }

      socket.data.userId = String(payload.id);
      socket.data.username = payload.username;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  registerPresence(io);

  io.on("connection", (socket) => {
    const clearTyping = () => {
      const typing = socket.data.typing;
      if (!typing) return;

      socket.to(typing.roomId).emit("userStopTyping", {
        username: socket.data.username,
      });
      delete socket.data.typing;
    };

    socket.on("joinRoom", (roomId) => {
      if (socket.data.typing?.roomId !== roomId) clearTyping();
    });
    socket.on("leaveRoom", clearTyping);

    socket.on("sendMessage", async (data, acknowledge) => {
      const reply = typeof acknowledge === "function" ? acknowledge : () => {};
      if (
        !data ||
        typeof data.roomId !== "string" ||
        !mongoose.isValidObjectId(data.roomId) ||
        typeof data.text !== "string" ||
        !data.text.trim()
      ) {
        reply({ success: false, message: "Invalid message." });
        return;
      }
      if (!socket.rooms.has(data.roomId)) {
        reply({
          success: false,
          message: "Join the room before sending a message.",
        });
        return;
      }

      try {
        let message = await Message.create({
          room: data.roomId,
          sender: socket.data.userId,
          text: data.text,
        });
        message = await message.populate("sender", "username");
        io.to(data.roomId).emit("receiveMessage", message);
        reply({ success: true });
      } catch (error) {
        console.error("Error saving message:", error);
        reply({ success: false, message: "Message could not be saved." });
      }
    });

    socket.on("typing", (data = {}) => {
      const { roomId } = data || {};
      if (
        typeof roomId !== "string" ||
        socket.data.roomName !== roomId ||
        !socket.data.username
      ) {
        return;
      }

      if (socket.data.typing?.roomId === roomId) return;
      clearTyping();
      socket.data.typing = { roomId };
      socket.to(roomId).emit("userTyping", {
        username: socket.data.username,
      });
    });

    socket.on("stopTyping", (data = {}) => {
      const { roomId } = data || {};
      if (socket.data.typing?.roomId === roomId) clearTyping();
    });

    socket.on("disconnect", clearTyping);
  });

  return io;
};

export const getIO = () => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};
