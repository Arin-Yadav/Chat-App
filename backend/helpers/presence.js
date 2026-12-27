// roomName -> Map(userId -> Set(socketId))
const rooms = new Map();

function broadcastCount(io, roomName) {
  const users = rooms.get(roomName);
  if (!users) return;

  const count = users.size - 1;
  for (const socketIds of users.values()) {
    for (const socketId of socketIds) {
      io.to(socketId).emit("onlineCount", { roomName, count });
    }
  }
}

function leaveCurrentRoom(io, socket) {
  const { roomName, userId } = socket.data;
  if (!roomName) return;

  const users = rooms.get(roomName);
  const sockets = users?.get(userId);
  sockets?.delete(socket.id);
  if (sockets?.size === 0) users.delete(userId);
  if (users?.size === 0) rooms.delete(roomName);

  socket.leave(roomName);
  socket.data.roomName = null;
  broadcastCount(io, roomName);
}

export default function registerPresence(io) {
  io.on("connection", (socket) => {
    // socket.data.userId must be set by your auth middleware (io.use)
    socket.on("joinRoom", (roomName) => {
      const { userId } = socket.data;
      if (!userId || typeof roomName !== "string" || !roomName) return;

      if (socket.data.roomName !== roomName) leaveCurrentRoom(io, socket);

      if (!rooms.has(roomName)) rooms.set(roomName, new Map());
      const users = rooms.get(roomName);
      if (!users.has(userId)) users.set(userId, new Set());
      users.get(userId).add(socket.id);

      socket.data.roomName = roomName;
      socket.join(roomName);
      broadcastCount(io, roomName);
    });

    socket.on("leaveRoom", () => leaveCurrentRoom(io, socket));
    socket.on("disconnect", () => leaveCurrentRoom(io, socket));
  });
}