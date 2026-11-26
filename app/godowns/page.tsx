"use client";
import Link from "next/link";
import { useState } from "react";
import { godowns } from "@/lib/data";
import { useStore } from "@/lib/store";
import { inr, stockStatus } from "@/lib/utils";
import { Badge, Card, Link2, PageHeader, Search, Table, Td } from "@/components/ui";

export default function Godowns() {
  const { items } = useStore();
  const [q, setQ] = useState("");
  const rows = items.filter((i) => `${i.name} ${i.sku}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="Godowns" sub="Where every item physically sits. Sales draw from the fullest godown first." action={<Link href="/transfers" className={Link2}>Move stock between godowns →</Link>} />
      <div className="grid gap-4 sm:grid-cols-3">
        {godowns.map((g) => {
          const units = items.reduce((a, i) => a + i.loc[g.id], 0);
          return (
            <Card key={g.id} className="p-5">
              <p className="font-display text-lg font-semibold">{g.name}</p>
              <p className="text-xs text-slate-500">{g.area}</p>
              <p className="mt-4 tabular-nums text-2xl">{units.toLocaleString("en-IN")} <span className="text-xs text-slate-500">units</span></p>
              <p className="mt-1 text-xs text-slate-500">{inr(items.reduce((a, i) => a + i.loc[g.id] * i.cost, 0))} at cost · {items.filter((i) => i.loc[g.id] > 0).length} items</p>
            </Card>
          );
        })}
      </div>
      <Card title="Item × godown" className="mt-6" action={<Search value={q} onChange={setQ} placeholder="Search item or SKU…" />}>
        <Table head={["Item", ...godowns.map((g) => ">" + g.name), ">Total", "Status"]} empty={!rows.length}>
          {rows.map((i) => (
            <tr key={i.sku}>
              <Td><p className="font-medium text-slate-900">{i.name}</p><p className="text-xs text-slate-500">{i.sku}</p></Td>
              {godowns.map((g) => <Td key={g.id} right className={i.loc[g.id] === 0 ? "text-slate-300" : ""}>{i.loc[g.id]}</Td>)}
              <Td right className="font-medium text-slate-900">{i.qty}</Td><Td><Badge>{stockStatus(i)}</Badge></Td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
