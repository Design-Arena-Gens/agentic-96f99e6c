import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export default async function Page() {
  const user = await getCurrentUser();
  return (
    <div className="card">
      <h2>Welcome{user ? `, ${user.username}` : ""}</h2>
      <div className="row" style={{marginTop:12}}>
        {!user && <Link className="button primary" href="/login">Login</Link>}
        {user && (
          <>
            <Link className="button" href="/sales">Sales</Link>
            <Link className="button" href="/admin">Admin</Link>
            <form action="/api/auth/logout" method="post"><button className="button danger" type="submit">Logout</button></form>
          </>
        )}
      </div>
    </div>
  );
}
