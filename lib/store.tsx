"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { seed, take, type Line, type State, type Move } from "./data";

type Result = { ok: true; id: string } | { ok: false; error: string };
type Api = State & {
  createSale: (customer: string, lines: Line[]) => Result;
  setSaleStatus: (id: string, status: "Paid" | "Cancelled") => void;
  createPurchase: (supplier: string, lines: Line[]) => Result;
  receivePurchase: (id: string, godown: string) => void;
  createTransfer: (sku: string, from: string, to: string, qty: number) => Result;
  reset: () => void;
};

const Ctx = createContext<Api | null>(null);
const KEY = "stockwise-demo-v2";
const today = () => new Date().toISOString().slice(0, 10);
const nextId = (prefix: string, ids: string[], start: number) => `${prefix}-${Math.max(start - 1, ...ids.map((i) => +i.split("-")[1])) + 1}`;

/** Apply signed qty deltas to items and append movement rows. Pure: returns a new state. */
function move(s: State, lines: Line[], sign: 1 | -1, type: Move["type"], ref: string, godown = "main"): State {
  const items = s.items.map((i) => ({ ...i, loc: { ...i.loc } }));
  const moves = [...s.moves];
  lines.forEach((l, n) => {
    const it = items.find((i) => i.sku === l.itemId)!;
    it.qty += sign * l.qty;
    if (sign < 0) take(it.loc, l.qty);
    else it.loc[godown] += l.qty;
    moves.push({ id: `M-${ref}-${l.itemId}-${type}-${n}`, date: today(), itemId: it.sku, type, qty: sign * l.qty, ref, balance: it.qty });
  });
  return { ...s, items, moves };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(seed);
  const [ready, setReady] = useState(false);

  // Restore after mount (avoids SSR hydration mismatch); persist on change.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setS(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
  }, [s, ready]);

  const api: Api = {
    ...s,
    createSale(customer, lines) {
      lines = lines.filter((l) => l.qty > 0);
      if (!customer || !lines.length) return { ok: false, error: "Pick a customer and add at least one item." };
      for (const l of lines) {
        const it = s.items.find((i) => i.sku === l.itemId)!;
        if (l.qty > it.qty) return { ok: false, error: `Only ${it.qty} ${it.unit} of ${it.name} in stock.` };
      }
      const id = nextId("INV", s.sales.map((x) => x.id), 1001);
      setS((p) => ({ ...move(p, lines, -1, "Sale", id), sales: [{ id, date: today(), customer, lines, status: "Pending" }, ...p.sales] }));
      return { ok: true, id };
    },
    setSaleStatus(id, status) {
      setS((p) => {
        const sale = p.sales.find((x) => x.id === id);
        if (!sale || sale.status === "Cancelled") return p;
        const base = status === "Cancelled" ? move(p, sale.lines, 1, "Sale cancelled", id) : p; // cancelling returns stock
        return { ...base, sales: p.sales.map((x) => (x.id === id ? { ...x, status } : x)) };
      });
    },
    createPurchase(supplier, lines) {
      lines = lines.filter((l) => l.qty > 0);
      if (!supplier || !lines.length) return { ok: false, error: "Pick a supplier and add at least one item." };
      const id = nextId("PO", s.purchases.map((x) => x.id), 2001);
      setS((p) => ({ ...p, purchases: [{ id, date: today(), supplier, lines, status: "Pending" }, ...p.purchases] }));
      return { ok: true, id };
    },
    receivePurchase(id, godown) {
      setS((p) => {
        const po = p.purchases.find((x) => x.id === id);
        if (!po || po.status === "Received") return p;
        return { ...move(p, po.lines, 1, "Purchase", id, godown), purchases: p.purchases.map((x) => (x.id === id ? { ...x, status: "Received" } : x)) };
      });
    },
    createTransfer(sku, from, to, qty) {
      const it = s.items.find((i) => i.sku === sku);
      if (!it || !from || !to || from === to) return { ok: false, error: "Choose two different godowns." };
      if (!(qty > 0) || qty > it.loc[from]) return { ok: false, error: `Only ${it.loc[from]} ${it.unit} available in the source godown.` };
      const id = nextId("TR", s.transfers.map((x) => x.id), 3001);
      setS((p) => ({
        ...p,
        items: p.items.map((i) => (i.sku === sku ? { ...i, loc: { ...i.loc, [from]: i.loc[from] - qty, [to]: i.loc[to] + qty } } : i)),
        transfers: [{ id, date: today(), itemId: sku, from, to, qty }, ...p.transfers],
      }));
      return { ok: true, id };
    },
    reset() { setS(seed()); },
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useStore = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore outside StoreProvider");
  return c;
};
