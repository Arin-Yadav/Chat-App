import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Message from "../models/messages.models.js";
import { getIO } from "../helpers/socket.js";

const router = express.Router();

function authenticate(req, res, next) {
  try {
    const payload = jwt.verify(
      req.cookies?.["access-token"],
      process.env.JWT_SECRET,
    );
    if (typeof payload === "string" || !payload.id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    req.user = payload;
    next();
  } catch {
    res.status(401).json({ success: false, message: "Unauthorized" });
  }
}

// Get messages for a room
router.get("/:roomId", authenticate, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.roomId)) {
      return res.status(400).json({ success: false, message: "Invalid room ID" });
    }

    const messages = await Message.find({ room: req.params.roomId })
      .populate("sender", "username")
      .sort({ createdAt: 1 });
    res.json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Save new message via REST
router.post("/send", authenticate, async (req, res) => {
  try {
    const { roomId, text } = req.body || {};
    if (
      !mongoose.isValidObjectId(roomId) ||
      typeof text !== "string" ||
      !text.trim()
    ) {
      return res.status(400).json({ success: false, message: "Invalid message." });
    }

    let message = await Message.create({
      room: roomId,
      sender: req.user.id,
      text,
    });

    message = await message.populate("sender", "username");

    getIO().to(roomId).emit("receiveMessage", message);

    res.status(201).json({ success: true, message });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
