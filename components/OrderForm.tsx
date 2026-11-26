"use client";
import { useState } from "react";
import type { Line } from "@/lib/data";
import { useStore } from "@/lib/store";
import { inr, total } from "@/lib/utils";
import { Btn, field } from "./ui";

/** Shared create form for sales (customer, sell price, stock-capped) and purchases (supplier, cost). */
export default function OrderForm({ kind, parties, onSubmit }: { kind: "sale" | "purchase"; parties: string[]; onSubmit: (party: string, lines: Line[]) => string | null }) {
  const { items } = useStore();
  const rate = (id: string) => { const i = items.find((x) => x.sku === id)!; return kind === "sale" ? i.price : i.cost; };
  const [party, setParty] = useState("");
  const [lines, setLines] = useState<Line[]>([{ itemId: items[0].sku, qty: 1, rate: rate(items[0].sku) }]);
  const [err, setErr] = useState<string | null>(null);
  const set = (n: number, p: Partial<Line>) => setLines((ls) => ls.map((l, i) => (i === n ? { ...l, ...p } : l)));

  return (
    <form onSubmit={(e) => { e.preventDefault(); setErr(onSubmit(party, lines)); }} className="space-y-5">
      <label className="block text-sm font-medium text-slate-700">{kind === "sale" ? "Customer" : "Supplier"}
        <select required value={party} onChange={(e) => setParty(e.target.value)} className={`${field} mt-1.5`}>
          <option value="">Select…</option>
          {parties.map((p) => <option key={p}>{p}</option>)}
        </select>
      </label>
      <div className="space-y-2">
        {lines.map((l, n) => {
          const it = items.find((i) => i.sku === l.itemId)!;
          return (
            <div key={n} className="grid grid-cols-[1fr_5rem_auto] items-center gap-2 sm:grid-cols-[1fr_6rem_7rem_auto]">
              <select aria-label="Item" value={l.itemId} onChange={(e) => set(n, { itemId: e.target.value, rate: rate(e.target.value) })} className={field}>
                {items.map((i) => <option key={i.sku} value={i.sku}>{i.name}{kind === "sale" ? ` (${i.qty} left)` : ""}</option>)}
              </select>
              <input aria-label="Quantity" type="number" min={1} max={kind === "sale" ? it.qty : undefined} value={l.qty} onChange={(e) => set(n, { qty: Math.max(0, +e.target.value) })} className={field} />
              <span className="hidden text-right text-sm tabular-nums text-slate-600 sm:block">{inr(l.qty * l.rate)}</span>
              <button type="button" aria-label="Remove line" disabled={lines.length === 1} onClick={() => setLines((ls) => ls.filter((_, i) => i !== n))} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-30">✕</button>
            </div>
          );
        })}
        <Btn type="button" variant="ghost" onClick={() => setLines((ls) => [...ls, { itemId: items[0].sku, qty: 1, rate: rate(items[0].sku) }])}>+ Add item</Btn>
      </div>
      {err && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
      <div className="flex items-center justify-between border-t border-rule pt-4">
        <p className="text-sm text-slate-500">Total <span className="ml-2 text-lg font-semibold text-slate-900">{inr(total(lines))}</span></p>
        <Btn type="submit">{kind === "sale" ? "Create invoice" : "Create purchase order"}</Btn>
      </div>
    </form>
  );
}
