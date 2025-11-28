import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, generateId } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { userHasPermission } from "@/lib/permissions";

const grantSchema = z.object({ role: z.enum(["SUPER_USER","ADMIN","USER","CASHIER"]), permissionKey: z.string().min(1) });

export async function GET() {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "permissions.manage")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  return NextResponse.json({ rolePermissions: db.data.rolePermissions });
}

export async function POST(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "permissions.manage")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const json = await req.json().catch(()=>({}));
  const parsed = grantSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ message: "Invalid body" }, { status: 400 });
  const exists = db.data.rolePermissions.some(rp=>rp.role===parsed.data.role && rp.permissionKey===parsed.data.permissionKey);
  if (exists) return NextResponse.json({ ok: true });
  db.data.rolePermissions.push({ id: generateId(), ...parsed.data });
  db.write();
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "permissions.manage")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role");
  const permissionKey = searchParams.get("permissionKey");
  if (!role || !permissionKey) return NextResponse.json({ message: "Missing params" }, { status: 400 });
  if (role === "SUPER_USER") return NextResponse.json({ message: "Cannot change SuperUser permissions" }, { status: 403 });
  db.data.rolePermissions = db.data.rolePermissions.filter(rp=>!(rp.role===role && rp.permissionKey===permissionKey));
  db.write();
  return NextResponse.json({ ok: true });
}
