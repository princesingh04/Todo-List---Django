import React, { useContext } from "react";
import { AuthContext } from "../context/AuthProvider";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav style={{ display:"flex", justifyContent:"space-between", padding:"8px 16px", borderBottom:"1px solid #ddd" }}>
      <div><strong>TodoApp</strong></div>
      <div>
        {user ? (
          <>
            <span style={{ marginRight: 12 }}>Hi, {user.username}</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <a href="/login" style={{ marginRight: 10 }}>Login</a>
            <a href="/register">Register</a>
          </>
        )}
      </div>
    </nav>
  );
}
