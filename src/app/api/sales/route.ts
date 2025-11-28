import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, generateId } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { userHasPermission } from "@/lib/permissions";

const saleSchema = z.object({ items: z.array(z.object({ productId: z.string(), qty: z.number().int().min(1) })) });

export async function GET() {
  const sales = db.data.sales;
  return NextResponse.json({ sales });
}

export async function POST(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "sales.create")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const json = await req.json().catch(()=>({}));
  const parsed = saleSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ message: "Invalid body" }, { status: 400 });
  const items = parsed.data.items.map(it => {
    const p = db.data.products.find(x=>x.id===it.productId);
    if (!p) throw new Error("Product not found");
    return { productId: p.id, name: p.name, qty: it.qty, unitPrice: p.price };
  });
  const total = items.reduce((s,i)=>s+i.unitPrice*i.qty, 0);
  const sale = { id: generateId(), items, total, cashierUsername: me.username, timestamp: new Date().toISOString() };
  db.data.sales.push(sale); db.write();
  return NextResponse.json({ sale });
}

export async function DELETE(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me || !userHasPermission(me, "sales.delete")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ message: "Missing id" }, { status: 400 });
  db.data.sales = db.data.sales.filter(s=>s.id!==id); db.write();
  return NextResponse.json({ ok: true });
}
