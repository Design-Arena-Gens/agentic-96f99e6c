"use client";
import useSWR from "swr";
import { useMemo, useState } from "react";

const fetcher = (url: string) => fetch(url).then(r=>r.json());

type Product = { id: string; name: string; price: number; sku: string };

type CartItem = { productId: string; qty: number };

export default function SalesPage() {
  const { data: prodData } = useSWR("/api/products", fetcher);
  const { data: meData } = useSWR("/api/me", fetcher);
  const { data: salesData, mutate: refreshSales } = useSWR("/api/sales", fetcher);
  const [cart, setCart] = useState<CartItem[]>([]);

  const products: Product[] = prodData?.products ?? [];
  const me = meData?.user;

  function addToCart(productId: string) {
    setCart(prev => {
      const existing = prev.find(c=>c.productId===productId);
      if (existing) return prev.map(c=>c.productId===productId ? { ...c, qty: c.qty+1 } : c);
      return [...prev, { productId, qty: 1 }];
    });
  }

  function removeFromCart(productId: string) {
    setCart(prev => prev.filter(c=>c.productId!==productId));
  }

  const cartDetailed = useMemo(() => cart.map(c => {
    const p = products.find(x=>x.id===c.productId)!;
    return { ...c, name: p?.name ?? "?", unitPrice: p?.price ?? 0 };
  }), [cart, products]);

  const total = cartDetailed.reduce((s,i)=>s+i.unitPrice*i.qty,0);

  async function checkout() {
    if (!cart.length) return;
    await fetch("/api/sales", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: cart }) });
    setCart([]);
    refreshSales();
  }

  async function deleteSale(id: string) {
    await fetch(`/api/sales?id=${id}`, { method: "DELETE" });
    refreshSales();
  }

  return (
    <div className="grid" style={{gridTemplateColumns:"repeat(12,1fr)", gap:16}}>
      <section className="card" style={{gridColumn:"span 7"}}>
        <h3>Products</h3>
        <div className="grid" style={{gridTemplateColumns:"repeat(3,1fr)", gap:10}}>
          {products.map(p => (
            <div key={p.id} className="card" style={{padding:12}}>
              <div style={{fontWeight:600}}>{p.name}</div>
              <div style={{fontSize:12, color:"var(--muted)"}}>{p.sku}</div>
              <div style={{marginTop:6}}>${p.price.toFixed(2)}</div>
              <button className="button primary" style={{marginTop:8}} onClick={()=>addToCart(p.id)}>Add</button>
            </div>
          ))}
        </div>
      </section>
      <section className="card" style={{gridColumn:"span 5"}}>
        <h3>Cart</h3>
        {cartDetailed.map(item => (
          <div key={item.productId} className="row" style={{justifyContent:"space-between", borderBottom:"1px solid #222", padding:"6px 0"}}>
            <div>{item.name} x {item.qty}</div>
            <div>${(item.unitPrice*item.qty).toFixed(2)}</div>
            <button className="button" onClick={()=>removeFromCart(item.productId)}>Remove</button>
          </div>
        ))}
        <div className="row" style={{justifyContent:"space-between", marginTop:8}}>
          <div>Total</div>
          <div>${total.toFixed(2)}</div>
        </div>
        <button disabled={!cart.length} className="button primary" style={{marginTop:8}} onClick={checkout}>Checkout</button>
      </section>
      <section className="card" style={{gridColumn:"span 12"}}>
        <h3>Recent Sales</h3>
        <div>
          {(salesData?.sales ?? []).map((s:any) => (
            <div key={s.id} className="row" style={{justifyContent:"space-between", borderBottom:"1px solid #222", padding:"6px 0"}}>
              <div>
                <div style={{fontWeight:600}}>#{s.id} by {s.cashierUsername}</div>
                <div style={{fontSize:12, color:"var(--muted)"}}>{new Date(s.timestamp).toLocaleString()}</div>
              </div>
              <div>${s.total.toFixed(2)}</div>
              {me?.roles?.includes("CASHIER") ? (
                <button className="button danger" disabled>Delete (not allowed)</button>
              ) : (
                <button className="button danger" onClick={()=>deleteSale(s.id)}>Delete</button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
