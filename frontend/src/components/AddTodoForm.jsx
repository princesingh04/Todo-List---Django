import React, { useState } from "react";

export default function AddTodoForm({ onCreate }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onCreate({ title, description: description || null, due_date: null });
    setTitle("");
    setDescription("");
  };

  return (
    <form onSubmit={submit} style={{ marginBottom: 16 }}>
      <div>
        <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
      </div>
      <div>
        <input placeholder="Description (optional)" value={description} onChange={e=>setDescription(e.target.value)} />
      </div>
      <div>
        <button type="submit">Add Todo</button>
      </div>
    </form>
  );
}
