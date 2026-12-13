import jwt from "jsonwebtoken";
import { readDb } from "../database.js";

export function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return res.status(401).json({ message: "No token provided" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = readDb().users.find((item) => item.id === decoded.id);
    if (!user) return res.status(401).json({ message: "User no longer exists" });
    req.user = { id: user.id, username: user.username, email: user.email, role: user.role };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

export function requireRole(role) {
  return (req, res, next) => req.user?.role === role
    ? next()
    : res.status(403).json({ message: `${role} access only` });
}

export async function authenticateSocket(socket, next) {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Authentication token required"));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = readDb().users.find((item) => item.id === decoded.id);
    if (!user) return next(new Error("User not found"));
    socket.user = { id: user.id, username: user.username, role: user.role };
    next();
  } catch {
    next(new Error("Invalid or expired token"));
  }
}