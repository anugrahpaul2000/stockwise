export type Item = { loc: Record<string, number>; sku: string; name: string; category: string; unit: string; cost: number; price: number; min: number; qty: number };
export type Line = { itemId: string; qty: number; rate: number };
export type SaleStatus = "Paid" | "Pending" | "Cancelled";
export type Sale = { id: string; date: string; customer: string; lines: Line[]; status: SaleStatus };
export type PurchaseStatus = "Pending" | "Received";
export type Purchase = { id: string; date: string; supplier: string; lines: Line[]; status: PurchaseStatus };
export type Move = { id: string; date: string; itemId: string; type: "Opening" | "Purchase" | "Sale" | "Sale cancelled"; qty: number; ref: string; balance: number };
export type Transfer = { id: string; date: string; itemId: string; from: string; to: string; qty: number };
export type State = { items: Item[]; sales: Sale[]; purchases: Purchase[]; moves: Move[]; transfers: Transfer[] };

export const godowns = [
  { id: "main", name: "Main Godown", area: "Industrial Estate" },
  { id: "north", name: "North Annex", area: "Bypass Road" },
  { id: "retail", name: "Retail Backroom", area: "Market Street" },
];
export const godownName = (id: string) => godowns.find((g) => g.id === id)?.name ?? id;
export const contacts: Record<string, { city: string; phone: string }> = {
  "Kaveri Traders": { city: "Coimbatore", phone: "98430 11201" }, "Orion Retail": { city: "Chennai", phone: "98410 55302" },
  "Bluebird Stores": { city: "Madurai", phone: "97890 23405" }, "Meridian Mart": { city: "Salem", phone: "99940 87612" },
  "Sundaram & Sons": { city: "Tiruppur", phone: "94430 66718" }, "Lotus Supermart": { city: "Erode", phone: "98650 90124" },
  "Northwind Supply": { city: "Bengaluru", phone: "80 4123 7788" }, "Prime Wholesale": { city: "Chennai", phone: "44 2819 4410" },
  "Vertex Imports": { city: "Tuticorin", phone: "461 233 9087" }, "Greenfield Agro": { city: "Thanjavur", phone: "4362 27 1190" },
};

/** Remove n units from godowns, largest holding first. Mutates loc. */
export function take(loc: Record<string, number>, n: number) {
  for (const g of Object.keys(loc).sort((a, b) => loc[b] - loc[a])) {
    const t = Math.min(loc[g], n);
    loc[g] -= t;
    n -= t;
  }
}

export const customers = ["Kaveri Traders", "Orion Retail", "Bluebird Stores", "Meridian Mart", "Sundaram & Sons", "Lotus Supermart"];
export const suppliers = ["Northwind Supply", "Prime Wholesale", "Vertex Imports", "Greenfield Agro"];

const I = (sku: string, name: string, category: string, unit: string, cost: number, price: number, min: number, qty: number): Item =>
  ({ sku, name, category, unit, cost, price, min, qty, loc: { main: qty - Math.floor(qty * 0.3) - Math.floor(qty * 0.2), north: Math.floor(qty * 0.3), retail: Math.floor(qty * 0.2) } });

// qty here is the OPENING balance; seed() replays orders on top of it.
const items: Item[] = [
  I("RC-001", "Basmati Rice 25kg", "Grocery", "bag", 1450, 1799, 20, 60),
  I("OL-002", "Sunflower Oil 15L", "Grocery", "can", 1620, 1950, 15, 40),
  I("SG-003", "Sugar 50kg", "Grocery", "bag", 2050, 2400, 12, 30),
  I("TE-004", "Assam Tea 1kg", "Beverage", "pack", 380, 520, 25, 90),
  I("CF-005", "Filter Coffee 500g", "Beverage", "pack", 290, 410, 25, 70),
  I("DT-006", "Detergent Powder 5kg", "Home care", "pack", 410, 560, 20, 55),
  I("SP-007", "Dish Soap 1L", "Home care", "bottle", 95, 140, 40, 150),
  I("NB-008", "Notebook A4 (pack of 10)", "Stationery", "pack", 220, 320, 30, 80),
  I("PN-009", "Gel Pens (box of 50)", "Stationery", "box", 310, 450, 15, 35),
  I("LB-010", "LED Bulb 9W (carton of 20)", "Electrical", "carton", 640, 880, 10, 25),
  I("EX-011", "Extension Board 4-socket", "Electrical", "pcs", 260, 395, 20, 45),
  I("WB-012", "Water Bottle 1L (carton of 24)", "Home care", "carton", 720, 990, 10, 18),
];

const L = (itemId: string, qty: number, rate?: number): Line => ({ itemId, qty, rate: rate ?? items.find((i) => i.sku === itemId)!.price });
const P = (itemId: string, qty: number): Line => ({ itemId, qty, rate: items.find((i) => i.sku === itemId)!.cost });

const sales: Sale[] = [
  { id: "INV-1001", date: "2026-11-02", customer: customers[0], status: "Paid", lines: [L("RC-001", 20), L("SG-003", 8)] },
  { id: "INV-1002", date: "2026-11-04", customer: customers[1], status: "Paid", lines: [L("TE-004", 40), L("CF-005", 30)] },
  { id: "INV-1003", date: "2026-11-07", customer: customers[2], status: "Paid", lines: [L("DT-006", 25), L("SP-007", 90)] },
  { id: "INV-1004", date: "2026-11-10", customer: customers[3], status: "Pending", lines: [L("NB-008", 45), L("PN-009", 20)] },
  { id: "INV-1005", date: "2026-11-13", customer: customers[4], status: "Paid", lines: [L("OL-002", 22), L("RC-001", 18)] },
  { id: "INV-1006", date: "2026-11-16", customer: customers[5], status: "Pending", lines: [L("LB-010", 14), L("EX-011", 28)] },
  { id: "INV-1007", date: "2026-11-19", customer: customers[0], status: "Paid", lines: [L("WB-012", 12), L("SP-007", 40)] },
  { id: "INV-1008", date: "2026-11-21", customer: customers[1], status: "Pending", lines: [L("TE-004", 30), L("SG-003", 10)] },
];

const purchases: Purchase[] = [
  { id: "PO-2001", date: "2026-11-01", supplier: suppliers[0], status: "Received", lines: [P("RC-001", 30), P("OL-002", 20)] },
  { id: "PO-2002", date: "2026-11-08", supplier: suppliers[1], status: "Received", lines: [P("NB-008", 40), P("PN-009", 15)] },
  { id: "PO-2003", date: "2026-11-15", supplier: suppliers[2], status: "Pending", lines: [P("LB-010", 30), P("EX-011", 40)] },
  { id: "PO-2004", date: "2026-11-18", supplier: suppliers[3], status: "Pending", lines: [P("SG-003", 40), P("TE-004", 60)] },
  { id: "PO-2005", date: "2026-11-22", supplier: suppliers[1], status: "Pending", lines: [P("WB-012", 24), P("DT-006", 30)] },
];

/** Build starting state by replaying seeded documents, so stock history always reconciles with quantities. */
export function seed(): State {
  const st: State = { items: items.map((i) => ({ ...i, loc: { ...i.loc } })), sales, purchases, moves: [], transfers: [] };
  st.items.forEach((i) => st.moves.push({ id: `M-${i.sku}-0`, date: "2026-11-01", itemId: i.sku, type: "Opening", qty: i.qty, ref: "Opening balance", balance: i.qty }));
  const docs = [
    ...sales.filter((s) => s.status !== "Cancelled").map((s) => ({ date: s.date, ref: s.id, type: "Sale" as const, lines: s.lines })),
    ...purchases.filter((p) => p.status === "Received").map((p) => ({ date: p.date, ref: p.id, type: "Purchase" as const, lines: p.lines })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  docs.forEach((d) =>
    d.lines.forEach((l) => {
      const it = st.items.find((i) => i.sku === l.itemId)!;
      it.qty += d.type === "Sale" ? -l.qty : l.qty;
      if (d.type === "Sale") take(it.loc, l.qty);
      else it.loc.main += l.qty;
      st.moves.push({ id: `M-${d.ref}-${l.itemId}`, date: d.date, itemId: l.itemId, type: d.type, qty: d.type === "Sale" ? -l.qty : l.qty, ref: d.ref, balance: it.qty });
    }),
  );
  const tr = (n: number, date: string, itemId: string, from: string, to: string, qty: number) => {
    const it = st.items.find((i) => i.sku === itemId)!;
    if (it.loc[from] < qty) throw new Error(`seed transfer ${n} exceeds stock ${JSON.stringify(it.loc)}`);
    it.loc[from] -= qty;
    it.loc[to] += qty;
    st.transfers.unshift({ id: `TR-${3000 + n}`, date, itemId, from, to, qty });
  };
  tr(1, "2026-11-12", "TE-004", "retail", "main", 5);
  tr(2, "2026-11-17", "SG-003", "main", "north", 3);
  tr(3, "2026-11-20", "OL-002", "north", "main", 4);
  return st;
}
