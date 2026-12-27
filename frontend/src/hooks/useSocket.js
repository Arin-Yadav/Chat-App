import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

export const useSocket = (
  roomId,
  userId,
  onMessageReceived,
  onTyping,
  onStopTyping,
) => {
  const socketRef = useRef(null);
  const callbacksRef = useRef({});
  const [presence, setPresence] = useState({ roomId: null, count: 0 });

  useEffect(() => {
    callbacksRef.current = { onMessageReceived, onTyping, onStopTyping };
  });

  useEffect(() => {
    if (!socketRef.current) {
      socketRef.current = io("http://localhost:5000", {
        withCredentials: true,
      });
    }

    const socket = socketRef.current;

    const join = () => {
      if (roomId) socket.emit("joinRoom", roomId);
    };
    const handleCount = ({ roomName, count }) => {
      if (roomName === roomId) setPresence({ roomId, count });
    };
    const handleMessage = (message) => {
      callbacksRef.current.onMessageReceived?.(message);
    };
    const handleTyping = ({ username }) => {
      callbacksRef.current.onTyping?.(username);
    };
    const handleStopTyping = ({ username }) => {
      callbacksRef.current.onStopTyping?.(username);
    };

    socket.on("onlineCount", handleCount);
    socket.on("connect", join); // also rejoins after a reconnect
    socket.on("receiveMessage", handleMessage);
    socket.on("userTyping", handleTyping);
    socket.on("userStopTyping", handleStopTyping);

    if (socket.connected) join();

    return () => {
      if (roomId) socket.emit("leaveRoom");
      socket.off("onlineCount", handleCount);
      socket.off("connect", join);
      socket.off("receiveMessage", handleMessage);
      socket.off("userTyping", handleTyping);
      socket.off("userStopTyping", handleStopTyping);
    };
  }, [roomId]);

  useEffect(() => {
    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, []);

  const sendMessage = useCallback(
    (text) => {
      const socket = socketRef.current;
      if (!roomId || !userId || !socket?.connected) {
        return Promise.reject(new Error("Chat connection is not ready."));
      }

      return new Promise((resolve, reject) => {
        socket.timeout(5000).emit("sendMessage", { roomId, text }, (error, result) => {
          if (error) {
            reject(new Error("Message send timed out. Please try again."));
          } else if (!result?.success) {
            reject(new Error(result?.message || "Message could not be sent."));
          } else {
            resolve();
          }
        });
      });
    },
    [roomId, userId],
  );

  const startTyping = useCallback(
    (username) => {
      if (roomId && username) {
        socketRef.current?.emit("typing", { roomId, username });
      }
    },
    [roomId],
  );

  const stopTyping = useCallback(
    (username) => {
      if (roomId && username) {
        socketRef.current?.emit("stopTyping", { roomId, username });
      }
    },
    [roomId],
  );

  // ignore a count left over from the previous room
  const onlineCount = presence.roomId === roomId ? presence.count : 0;

  return { sendMessage, startTyping, stopTyping, onlineCount };
};