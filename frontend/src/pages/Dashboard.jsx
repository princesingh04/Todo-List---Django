import React, { useContext, useEffect, useState } from "react";
import { todosAPI } from "../api/apiClient";
import AddTodoForm from "../components/AddTodoForm";
import TodoList from "../components/TodoList";
import { AuthContext } from "../context/AuthProvider";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await todosAPI.list();
      setTodos(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createTodo = async (payload) => {
    const res = await todosAPI.create(payload);
    setTodos(prev => [res.data, ...prev]);
  };

  const toggle = async (id, value) => {
    await todosAPI.markDone(id, value);
    setTodos(prev => prev.map(t => t.id === id ? { ...t, is_done: value } : t));
  };

  const del = async (id) => {
    await todosAPI.delete(id);
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Dashboard</h2>
      <div style={{ marginBottom: 8 }}>Logged in as <strong>{user?.username}</strong></div>
      <AddTodoForm onCreate={createTodo} />
      {loading ? <div>Loading...</div> : <TodoList todos={todos} onToggle={toggle} onDelete={del} />}
    </div>
  );
}
