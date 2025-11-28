"use client";
import { useState } from "react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
    if (res.ok) {
      window.location.href = "/";
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.message ?? "Login failed");
    }
  }

  return (
    <div className="card" style={{maxWidth:420}}>
      <h2>Login</h2>
      <form onSubmit={onSubmit} className="row" style={{flexDirection:"column", gap:10}}>
        <input className="input" placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} />
        <input type="password" className="input" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
        {error && <div style={{color:"var(--danger)", fontSize:14}}>{error}</div>}
        <button className="button primary" type="submit">Sign in</button>
      </form>
    </div>
  );
}
