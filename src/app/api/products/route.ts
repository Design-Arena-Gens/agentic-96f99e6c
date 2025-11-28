import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, generateId } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { userHasPermission } from "@/lib/permissions";

const upsertSchema = z.object({ id: z.string().optional(), name: z.string().min(1), price: z.number().min(0), sku: z.string().min(1) });

export async function GET() {
  return NextResponse.json({ products: db.data.products });
}

export async function POST(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "products.edit")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const json = await req.json().catch(()=>({}));
  const parsed = upsertSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ message: "Invalid body" }, { status: 400 });
  if (parsed.data.id) {
    const p = db.data.products.find(x=>x.id===parsed.data.id);
    if (!p) return NextResponse.json({ message: "Not found" }, { status: 404 });
    p.name = parsed.data.name; p.price = parsed.data.price; p.sku = parsed.data.sku;
    db.write();
    return NextResponse.json({ product: p });
  } else {
    const p = { id: generateId(), name: parsed.data.name, price: parsed.data.price, sku: parsed.data.sku };
    db.data.products.push(p); db.write();
    return NextResponse.json({ product: p });
  }
}
