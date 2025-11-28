import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, generateId } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { userHasPermission } from "@/lib/permissions";
import { hashPassword } from "@/lib/crypto";

const createSchema = z.object({ username: z.string().min(1), password: z.string().min(6), roles: z.array(z.enum(["SUPER_USER","ADMIN","USER","CASHIER"])) });
const updateSchema = z.object({ id: z.string(), password: z.string().min(6).optional(), roles: z.array(z.enum(["SUPER_USER","ADMIN","USER","CASHIER"])) });

export async function GET() {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "users.manage")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  return NextResponse.json({ users: db.data.users.map(u=>({ id: u.id, username: u.username, roles: u.roles, isActive: u.isActive })) });
}

export async function POST(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "users.manage")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const json = await req.json().catch(()=>({}));
  const parsed = createSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ message: "Invalid body" }, { status: 400 });
  if (db.data.users.some(u=>u.username.toLowerCase()===parsed.data.username.toLowerCase())) return NextResponse.json({ message: "Username exists" }, { status: 400 });
  const user = { id: generateId(), username: parsed.data.username, passwordHash: hashPassword(parsed.data.password), roles: parsed.data.roles, isActive: true };
  db.data.users.push(user); db.write();
  return NextResponse.json({ id: user.id, username: user.username, roles: user.roles });
}

export async function PUT(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "users.manage")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const json = await req.json().catch(()=>({}));
  const parsed = updateSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ message: "Invalid body" }, { status: 400 });
  const user = db.data.users.find(u=>u.id===parsed.data.id);
  if (!user) return NextResponse.json({ message: "Not found" }, { status: 404 });
  if (user.roles.includes("SUPER_USER") && (!me.roles.includes("SUPER_USER"))) return NextResponse.json({ message: "Cannot modify SuperUser" }, { status: 403 });
  if (parsed.data.password) user.passwordHash = hashPassword(parsed.data.password);
  user.roles = parsed.data.roles;
  db.write();
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "users.manage")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ message: "Missing id" }, { status: 400 });
  const user = db.data.users.find(u=>u.id===id);
  if (!user) return NextResponse.json({ message: "Not found" }, { status: 404 });
  if (user.roles.includes("SUPER_USER")) return NextResponse.json({ message: "Cannot delete SuperUser" }, { status: 403 });
  db.data.users = db.data.users.filter(u=>u.id!==id);
  db.write();
  return NextResponse.json({ ok: true });
}
