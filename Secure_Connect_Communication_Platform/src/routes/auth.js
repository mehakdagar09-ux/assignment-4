import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { readDb, writeDb } from "../database.js";

const router = Router();

router.post("/signup", async (req, res) => {
  try {
    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!username || !email || password.length < 6)
      return res.status(400).json({ message: "Username, valid email and password (minimum 6 characters) are required" });

    const db = readDb();
    if (db.users.some((u) => u.email === email))
      return res.status(409).json({ message: "Email already registered" });

    const passwordHash = await bcrypt.hash(password, 10);
    const role = email === String(process.env.ADMIN_EMAIL || "").toLowerCase() ? "admin" : "user";
    const user = { id: randomUUID(), username, email, passwordHash, role, createdAt: new Date().toISOString() };
    db.users.push(user);
    writeDb(db);
    res.status(201).json({ message: "User registered successfully", user: { id: user.id, username, email, role } });
  } catch {
    res.status(500).json({ message: "Could not register user" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = readDb().users.find((u) => u.email === email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      return res.status(401).json({ message: "Invalid email or password" });

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );
    res.json({ message: "Login successful", token, user: { id: user.id, username: user.username, email, role: user.role } });
  } catch {
    res.status(500).json({ message: "Could not log in" });
  }
});

export default router;