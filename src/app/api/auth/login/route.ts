import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { signIn } from "@/lib/auth";

const schema = z.object({ username: z.string().min(1), password: z.string().min(1) });

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ message: "Invalid body" }, { status: 400 });
  const user = await signIn(parsed.data.username, parsed.data.password);
  if (!user) return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
  return NextResponse.json({ id: user.id, username: user.username, roles: user.roles });
}
