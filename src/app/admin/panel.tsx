"use client";
import useSWR from "swr";
import { useState } from "react";

const fetcher = (url: string) => fetch(url).then(r=>r.json());

export default function AdminPanelClient() {
  const { data: usersData, mutate: refreshUsers } = useSWR("/api/admin/users", fetcher);
  const { data: permsData, mutate: refreshPerms } = useSWR("/api/admin/permissions", fetcher);
  const { data: rpData, mutate: refreshRP } = useSWR("/api/admin/role-permissions", fetcher);
  const [newUser, setNewUser] = useState({ username: "", password: "", roles: ["USER"] as string[] });
  const [newPerm, setNewPerm] = useState({ key: "", description: "" });

  async function createUser() {
    await fetch("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newUser) });
    setNewUser({ username: "", password: "", roles: ["USER"] });
    refreshUsers();
  }

  async function toggleRole(userId: string, role: string) {
    const u = usersData?.users.find((x:any)=>x.id===userId);
    if (!u) return;
    const roles = u.roles.includes(role) ? u.roles.filter((r:string)=>r!==role) : [...u.roles, role];
    await fetch("/api/admin/users", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: userId, roles }) });
    refreshUsers();
  }

  async function deleteUser(id: string) {
    await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
    refreshUsers();
  }

  async function createPerm() {
    await fetch("/api/admin/permissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newPerm) });
    setNewPerm({ key: "", description: "" });
    refreshPerms();
  }

  async function toggleRolePermission(role: string, key: string) {
    const exists = rpData?.rolePermissions?.some((rp:any)=>rp.role===role && rp.permissionKey===key);
    if (exists) {
      await fetch(`/api/admin/role-permissions?role=${role}&permissionKey=${key}`, { method: "DELETE" });
    } else {
      await fetch(`/api/admin/role-permissions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role, permissionKey: key }) });
    }
    refreshRP();
  }

  return (
    <div className="grid" style={{gridTemplateColumns:"repeat(12,1fr)", gap:16}}>
      <section className="card" style={{gridColumn:"span 6"}}>
        <h3>Users</h3>
        <div className="row" style={{gap:8, marginTop:8}}>
          <input className="input" placeholder="Username" value={newUser.username} onChange={e=>setNewUser(v=>({...v, username:e.target.value}))} />
          <input type="password" className="input" placeholder="Password" value={newUser.password} onChange={e=>setNewUser(v=>({...v, password:e.target.value}))} />
          <button className="button primary" onClick={createUser}>Add</button>
        </div>
        <div style={{marginTop:12}}>
          {(usersData?.users ?? []).map((u:any)=> (
            <div key={u.id} className="row" style={{justifyContent:"space-between", borderBottom:"1px solid #222", padding:"8px 0"}}>
              <div>
                <div style={{fontWeight:600}}>{u.username}</div>
                <div style={{fontSize:12, color:"var(--muted)"}}>{u.roles.join(", ")}</div>
              </div>
              <div className="row">
                {(["SUPER_USER","ADMIN","USER","CASHIER"]).map(r => (
                  <button key={r} className="button" onClick={()=>toggleRole(u.id, r)}>{u.roles.includes(r) ? `? ${r}` : r}</button>
                ))}
                <button className="button danger" onClick={()=>deleteUser(u.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="card" style={{gridColumn:"span 6"}}>
        <h3>Permissions</h3>
        <div className="row" style={{gap:8, marginTop:8}}>
          <input className="input" placeholder="Key" value={newPerm.key} onChange={e=>setNewPerm(v=>({...v, key:e.target.value}))} />
          <input className="input" placeholder="Description" value={newPerm.description} onChange={e=>setNewPerm(v=>({...v, description:e.target.value}))} />
          <button className="button primary" onClick={createPerm}>Add</button>
        </div>
        <div style={{marginTop:12}}>
          {(permsData?.permissions ?? []).map((p:any)=> (
            <div key={p.id} className="row" style={{justifyContent:"space-between", borderBottom:"1px solid #222", padding:"6px 0"}}>
              <div>
                <div style={{fontWeight:600}}>{p.key}</div>
                <div style={{fontSize:12, color:"var(--muted)"}}>{p.description}</div>
              </div>
              <div className="row">
                {(["SUPER_USER","ADMIN","USER","CASHIER"]).map(role => (
                  <button key={role} className="button" onClick={()=>toggleRolePermission(role, p.key)}>
                    {rpData?.rolePermissions?.some((rp:any)=>rp.role===role && rp.permissionKey===p.key) ? `? ${role}` : role}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
