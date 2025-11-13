import React from "react";
import dayjs from "dayjs";

export default function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <div style={{
      padding: 8, border: "1px solid #eee", marginBottom: 8,
      display: "flex", justifyContent: "space-between", alignItems:"center"
    }}>
      <div>
        <div style={{ fontWeight: 600 }}>
          {todo.title} {todo.is_done ? <span style={{ color: "green" }}>(Done)</span> : null}
        </div>
        <div style={{ color: "#555" }}>{todo.description}</div>
        <div style={{ color: "#888", fontSize: 12 }}>
          {todo.due_date ? `Due: ${dayjs(todo.due_date).format("YYYY-MM-DD HH:mm")}` : null}
        </div>
      </div>
      <div>
        <button onClick={() => onToggle(todo.id, !todo.is_done)} style={{ marginRight: 8 }}>
          {todo.is_done ? "Undo" : "Mark Done"}
        </button>
        <button onClick={() => onDelete(todo.id)}>Delete</button>
      </div>
    </div>
  );
}
