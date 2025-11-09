import express from "express";
import cors from "cors";
import multer from "multer";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";

import { db } from "./connect.js"; // ✅ make sure you have db connection
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import postRoutes from "./routes/posts.js";
import commentRoutes from "./routes/comments.js";
import likeRoutes from "./routes/likes.js";
import relationshipRoutes from "./routes/relationships.js";
import storyRoutes from "./routes/stories.js";
import messageRoutes from "./routes/messages.js"; // ✅ new chat route

const app = express();

// ✅ Allow credentials for cookies
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Credentials", true);
  next();
});

// ✅ Middlewares
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:3000", // your React app
  })
);
app.use(cookieParser());

// ✅ File Upload setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "../client/public/upload");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + file.originalname);
  },
});

const upload = multer({ storage: storage });

app.post("/api/upload", upload.single("file"), (req, res) => {
  const file = req.file;
  res.status(200).json(file.filename);
});

// ✅ API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/relationships", relationshipRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/messages", messageRoutes); // ✅ chat route

// ✅ Create HTTP server (required for socket.io)
const server = http.createServer(app);

// ✅ WebSocket server setup
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

let onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  // Add user to online list
  socket.on("addUser", (userId) => {
    onlineUsers.set(userId, socket.id);
    console.log("✅ Online users:", Array.from(onlineUsers.keys()));
  });

  // Handle message sending
  socket.on("sendMessage", ({ senderId, receiverId, text }) => {
    // ✅ Save message in DB
    const q = "INSERT INTO messages (`senderId`, `receiverId`, `text`) VALUES (?, ?, ?)";
    db.query(q, [senderId, receiverId, text], (err) => {
      if (err) console.log("❌ DB Error:", err);
    });

    // ✅ Send message to receiver if online
    const receiverSocket = onlineUsers.get(receiverId);
    if (receiverSocket) {
      io.to(receiverSocket).emit("receiveMessage", { senderId, text });
    }
  });

  // Remove user when disconnected
  socket.on("disconnect", () => {
    for (let [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) onlineUsers.delete(userId);
    }
    console.log("🔴 User disconnected:", socket.id);
  });
});

// ✅ Start server
server.listen(8800, () => {
  console.log("🚀 API & WebSocket server running on port 8800");
});
