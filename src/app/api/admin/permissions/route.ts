import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, generateId } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { userHasPermission } from "@/lib/permissions";

const createSchema = z.object({ key: z.string().min(1), description: z.string().min(1) });

export async function GET() {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "permissions.manage")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  return NextResponse.json({ permissions: db.data.permissions });
}

export async function POST(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "permissions.manage")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const json = await req.json().catch(()=>({}));
  const parsed = createSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ message: "Invalid body" }, { status: 400 });
  if (db.data.permissions.some(p=>p.key===parsed.data.key)) return NextResponse.json({ message: "Permission exists" }, { status: 400 });
  const perm = { id: generateId(), ...parsed.data };
  db.data.permissions.push(perm);
  db.write();
  return NextResponse.json({ permission: perm });
}

export async function DELETE(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "permissions.manage")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ message: "Missing id" }, { status: 400 });
  const perm = db.data.permissions.find(p=>p.id===id);
  if (!perm) return NextResponse.json({ message: "Not found" }, { status: 404 });
  db.data.permissions = db.data.permissions.filter(p=>p.id!==id);
  db.data.rolePermissions = db.data.rolePermissions.filter(rp=>rp.permissionKey!==perm.key);
  db.write();
  return NextResponse.json({ ok: true });
}
