import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

const h = React.createElement;

function App() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  async function loadNotes() {
    setError("");
    const res = await fetch("/api/notes");
    if (!res.ok) {
      setError("Failed to load notes");
      return;
    }
    setNotes(await res.json());
  }

  useEffect(() => {
    loadNotes();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: trimmed }),
    });

    if (!res.ok) {
      setError("Failed to save note");
      return;
    }

    setText("");
    await loadNotes();
  }

  async function handleDelete(id) {
    const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Failed to delete note");
      return;
    }
    await loadNotes();
  }

  return h(
    "main",
    null,
    h("h1", null, "MERN Checkpoint Notes"),
    error ? h("p", { role: "alert" }, error) : null,
    h(
      "form",
      { onSubmit: handleSubmit },
      h("input", {
        value: text,
        onChange: (e) => setText(e.target.value),
        placeholder: "Add a note",
      }),
      h("button", { type: "submit" }, "Save")
    ),
    h(
      "ul",
      null,
      notes.map((note) =>
        h(
          "li",
          { key: note._id },
          h("span", null, note.text),
          h(
            "button",
            { type: "button", onClick: () => handleDelete(note._id) },
            "Delete"
          )
        )
      )
    )
  );
}

createRoot(document.getElementById("root")).render(h(App));
