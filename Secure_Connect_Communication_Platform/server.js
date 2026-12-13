import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { Server } from "socket.io";
import authRoutes from "./src/routes/auth.js";
import notesRoutes from "./src/routes/notes.js";
import { authenticate, requireRole, authenticateSocket } from "./src/middleware/auth.js";
import { events } from "./src/events.js";
import { ensureDatabase } from "./src/database.js";

dotenv.config();
const app = express();
const server = http.createServer(app);
const io = new Server(server);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => res.json({ status: "ok", message: "Secure Connect API is running" }));
app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);

app.get("/api/admin", authenticate, requireRole("admin"), (req, res) => {
  res.json({ message: "Welcome, admin", user: req.user });
});

io.use(authenticateSocket);
io.on("connection", (socket) => {
  const user = socket.user;
  socket.join("general");
  events.emit("user:connected", { username: user.username, at: new Date().toISOString() });
  socket.emit("chat:system", { message: `Welcome ${user.username}! You joined the general room.` });

  socket.on("chat:message", (payload) => {
    const message = String(payload?.message || "").trim().slice(0, 500);
    if (!message) return;
    const item = { username: user.username, message, sentAt: new Date().toISOString() };
    io.to("general").emit("chat:message", item);
    events.emit("chat:message", item);
  });

  socket.on("disconnect", () => {
    events.emit("user:disconnected", { username: user.username, at: new Date().toISOString() });
  });
});

events.on("user:connected", (data) => console.log(`[EVENT] ${data.username} connected`));
events.on("user:disconnected", (data) => console.log(`[EVENT] ${data.username} disconnected`));
events.on("chat:message", (data) => console.log(`[CHAT] ${data.username}: ${data.message}`));

const PORT = process.env.PORT || 5000;
ensureDatabase();
server.listen(PORT, () => console.log(`Server listening at http://localhost:${PORT}`));