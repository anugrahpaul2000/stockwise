"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { fmtDate, inr, stockStatus, total } from "@/lib/utils";
import { Badge, Card, Link2, PageHeader, Stat, StatRow, Table, Td } from "@/components/ui";

export default function Dashboard() {
  const { items, sales, purchases, moves } = useStore();
  const live = sales.filter((s) => s.status !== "Cancelled");
  const low = items.filter((i) => stockStatus(i) !== "In stock").sort((a, b) => a.qty / a.min - b.qty / b.min);
  const pending = purchases.filter((p) => p.status === "Pending");
  const recent = moves.filter((m) => m.type !== "Opening").reverse().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  const rev: Record<string, number> = {};
  live.forEach((s) => s.lines.forEach((l) => (rev[l.itemId] = (rev[l.itemId] ?? 0) + l.qty * l.rate)));
  const top = Object.entries(rev)
    .sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <>
      <PageHeader title="Dashboard" sub="Live overview. Every number updates as you receive purchases and raise invoices." />
      <StatRow>
        <Stat label="Stock value" value={inr(items.reduce((a, i) => a + i.qty * i.cost, 0))} hint={`${items.length} items tracked`} />
        <Stat label="Sales" value={inr(live.reduce((a, s) => a + total(s.lines), 0))} hint={`${live.length} invoices · ${sales.filter((s) => s.status === "Pending").length} unpaid`} />
        <Stat label="Open purchases" value={String(pending.length)} hint={`${inr(pending.reduce((a, p) => a + total(p.lines), 0))} awaiting delivery`} />
        <Stat label="Low stock alerts" value={String(low.length)} hint="At or below minimum level" accent={low.length > 0} />
      </StatRow>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card title="Low stock alerts" className="lg:col-span-3" action={<Link href="/purchases" className={Link2}>Raise purchase order →</Link>}>
          {low.length === 0 ? <p className="px-5 py-10 text-center text-sm text-slate-500">Every item is above its minimum level.</p> : (
            <Table head={["Item", ">On hand", ">Minimum", "Status"]}>
              {low.map((i) => (
                <tr key={i.sku}>
                  <Td><p className="font-medium text-slate-900">{i.name}</p><p className="text-xs text-slate-500">{i.sku}</p></Td>
                  <Td right>{i.qty} {i.unit}</Td><Td right>{i.min}</Td><Td><Badge>{stockStatus(i)}</Badge></Td>
                </tr>
              ))}
            </Table>
          )}
        </Card>

        <Card title="Top items by revenue" className="lg:col-span-2">
          <ul className="space-y-4 p-5">
            {top.map(([id, v]) => (
              <li key={id}>
                <div className="mb-1 flex justify-between text-sm"><span className="text-slate-700">{items.find((i) => i.sku === id)?.name}</span><span className="tabular-nums text-xs text-slate-500">{inr(v)}</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-2 rounded-full bg-accent transition-all duration-500" style={{ width: `${(v / top[0][1]) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Recent activity" className="mt-6" action={<Link href="/stock" className={Link2}>Full stock history →</Link>}>
        <Table head={["Date", "Item", "Type", "Reference", ">Qty"]}>
          {recent.map((m) => (
            <tr key={m.id}>
              <Td>{fmtDate(m.date)}</Td><Td className="font-medium text-slate-900">{items.find((i) => i.sku === m.itemId)?.name}</Td>
              <Td><Badge>{m.type}</Badge></Td><Td>{m.ref}</Td>
              <Td right className={m.qty > 0 ? "text-emerald-700" : "text-red-600"}>{m.qty > 0 ? "+" : ""}{m.qty}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
