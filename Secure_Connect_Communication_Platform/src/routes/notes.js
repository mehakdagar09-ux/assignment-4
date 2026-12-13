import { Router } from "express";
import { randomUUID } from "crypto";
import { authenticate } from "../middleware/auth.js";
import { readDb, writeDb } from "../database.js";

const router = Router();
router.use(authenticate);

router.get("/", (req, res) => {
  const notes = readDb().notes.filter((note) => note.ownerId === req.user.id);
  res.json(notes);
});

router.post("/", (req, res) => {
  const title = String(req.body.title || "").trim();
  const content = String(req.body.content || "").trim();
  if (!title || !content) return res.status(400).json({ message: "Title and content are required" });
  const db = readDb();
  const note = { id: randomUUID(), title, content, ownerId: req.user.id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  db.notes.push(note);
  writeDb(db);
  res.status(201).json(note);
});

router.put("/:id", (req, res) => {
  const db = readDb();
  const note = db.notes.find((item) => item.id === req.params.id && item.ownerId === req.user.id);
  if (!note) return res.status(404).json({ message: "Note not found" });
  if (req.body.title !== undefined) note.title = String(req.body.title).trim();
  if (req.body.content !== undefined) note.content = String(req.body.content).trim();
  note.updatedAt = new Date().toISOString();
  writeDb(db);
  res.json(note);
});

router.delete("/:id", (req, res) => {
  const db = readDb();
  const index = db.notes.findIndex((item) => item.id === req.params.id && item.ownerId === req.user.id);
  if (index === -1) return res.status(404).json({ message: "Note not found" });
  db.notes.splice(index, 1);
  writeDb(db);
  res.json({ message: "Note deleted successfully" });
});

export default router;