const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.set("trust proxy", 1);
app.use(cors());
app.use(express.json());

const Note = mongoose.model(
  "Note",
  new mongoose.Schema(
    { text: { type: String, required: true, trim: true } },
    { timestamps: true }
  )
);

app.get("/api/health", (req, res) => {
  res.json({ ok: true, dbState: mongoose.connection.readyState });
});

app.get("/api/notes", async (req, res, next) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    next(err);
  }
});

app.post("/api/notes", async (req, res, next) => {
  try {
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (!text) {
      return res.status(400).json({ error: "text is required" });
    }
    const note = await Note.create({ text });
    res.status(201).json(note);
  } catch (err) {
    next(err);
  }
});

app.delete("/api/notes/:id", async (req, res, next) => {
  try {
    const deleted = await Note.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

const staticDir = path.join(__dirname, "public");
app.use(express.static(staticDir));

app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(staticDir, "index.html"));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const port = process.env.PORT || 8080;

async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required");
  }
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`Listening on ${port}`));
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
