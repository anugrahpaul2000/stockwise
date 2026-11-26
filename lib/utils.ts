import type { Item, Line } from "./data";
export const inr = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
export const total = (lines: Line[]) => lines.reduce((a, l) => a + l.qty * l.rate, 0);
export const fmtDate = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
export type StockStatus = "Out of stock" | "Low" | "In stock";
export const stockStatus = (i: Item): StockStatus => (i.qty <= 0 ? "Out of stock" : i.qty <= i.min ? "Low" : "In stock");

export function toCsv(rows: (string | number)[][], name: string) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = name;
  a.click();
}
