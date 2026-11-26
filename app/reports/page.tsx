"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { fmtDate, inr, stockStatus, toCsv, total } from "@/lib/utils";
import { Badge, Btn, Card, PageHeader, Table, Td } from "@/components/ui";

const tabs = ["Stock", "Sales", "Purchase"] as const;

export default function Reports() {
  const { items, sales, purchases } = useStore();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Stock");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const inRange = (d: string) => (!from || d >= from) && (!to || d <= to);
  const s = sales.filter((x) => inRange(x.date));
  const p = purchases.filter((x) => inRange(x.date));

  const exports = {
    Stock: () => toCsv([["SKU", "Item", "Qty", "Min", "Value", "Status"], ...items.map((i) => [i.sku, i.name, i.qty, i.min, i.qty * i.cost, stockStatus(i)])], "stock-report.csv"),
    Sales: () => toCsv([["Invoice", "Date", "Customer", "Amount", "Status"], ...s.map((x) => [x.id, x.date, x.customer, total(x.lines), x.status])], "sales-report.csv"),
    Purchase: () => toCsv([["PO", "Date", "Supplier", "Amount", "Status"], ...p.map((x) => [x.id, x.date, x.supplier, total(x.lines), x.status])], "purchase-report.csv"),
  };
  const sum = (a: { lines: Parameters<typeof total>[0]; status: string }[], skip: string) => a.filter((x) => x.status !== skip).reduce((n, x) => n + total(x.lines), 0);

  return (
    <>
      <PageHeader title="Reports" sub="Filter by date and export to CSV." action={<Btn onClick={exports[tab]}>Export CSV</Btn>} />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-rule p-4">
          <div role="tablist" className="flex gap-5">
            {tabs.map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`border-b-2 px-0.5 py-1.5 text-sm font-semibold transition ${tab === t ? "border-accent text-accent" : "border-transparent text-slate-500 hover:text-slate-800"}`}>{t}</button>
            ))}
          </div>
          {tab !== "Stock" && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <input type="date" aria-label="From" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-rule px-2.5 py-1.5" />→
              <input type="date" aria-label="To" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-rule px-2.5 py-1.5" />
            </div>
          )}
          <p className="ml-auto text-sm font-medium text-slate-900">
            {tab === "Stock" && `Total value ${inr(items.reduce((n, i) => n + i.qty * i.cost, 0))}`}
            {tab === "Sales" && `Revenue ${inr(sum(s, "Cancelled"))}`}
            {tab === "Purchase" && `Spend ${inr(p.reduce((n, x) => n + total(x.lines), 0))}`}
          </p>
        </div>

        {tab === "Stock" && (
          <Table head={["Item", "Category", ">Qty", ">Unit cost", ">Value", "Status"]}>
            {items.map((i) => <tr key={i.sku}><Td className="font-medium text-slate-900">{i.name}</Td><Td>{i.category}</Td><Td right>{i.qty}</Td><Td right>{inr(i.cost)}</Td><Td right>{inr(i.qty * i.cost)}</Td><Td><Badge>{stockStatus(i)}</Badge></Td></tr>)}
          </Table>
        )}
        {tab === "Sales" && (
          <Table head={["Invoice", "Date", "Customer", ">Amount", "Status"]} empty={!s.length}>
            {s.map((x) => <tr key={x.id}><Td className="font-medium text-slate-900">{x.id}</Td><Td>{fmtDate(x.date)}</Td><Td>{x.customer}</Td><Td right>{inr(total(x.lines))}</Td><Td><Badge>{x.status}</Badge></Td></tr>)}
          </Table>
        )}
        {tab === "Purchase" && (
          <Table head={["PO", "Date", "Supplier", ">Amount", "Status"]} empty={!p.length}>
            {p.map((x) => <tr key={x.id}><Td className="font-medium text-slate-900">{x.id}</Td><Td>{fmtDate(x.date)}</Td><Td>{x.supplier}</Td><Td right>{inr(total(x.lines))}</Td><Td><Badge>{x.status}</Badge></Td></tr>)}
          </Table>
        )}
      </Card>
    </>
  );
}
