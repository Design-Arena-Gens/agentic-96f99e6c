import { getCurrentUser } from "@/lib/auth";
import AdminPanelClient from "./panel";

export default async function AdminPage() {
  const me = await getCurrentUser();
  if (!me) return <div className="card">Please login.</div>;
  return (
    <div className="card">
      <h2>Admin</h2>
      <AdminPanelClient />
    </div>
  );
}
