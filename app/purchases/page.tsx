"use client";
import { useState } from "react";
import { godowns, suppliers } from "@/lib/data";
import { useStore } from "@/lib/store";
import { fmtDate, inr, total } from "@/lib/utils";
import { Badge, Btn, Card, Modal, PageHeader, Search, Select, Table, Td } from "@/components/ui";
import OrderForm from "@/components/OrderForm";

export default function Purchases() {
  const { purchases, items, createPurchase, receivePurchase } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [open, setOpen] = useState(false);
  const [dest, setDest] = useState<Record<string, string>>({});
  const rows = purchases.filter((p) => (status === "All" || p.status === status) && `${p.id} ${p.supplier}`.toLowerCase().includes(q.toLowerCase()));
  const name = (id: string) => items.find((i) => i.sku === id)?.name;

  return (
    <>
      <PageHeader title="Purchase" sub="Receive an order into a godown and the stock goes up automatically." action={<Btn onClick={() => setOpen(true)}>+ New purchase order</Btn>} />
      <Card>
        <div className="flex flex-wrap gap-3 border-b border-rule p-4">
          <Search value={q} onChange={setQ} placeholder="Search PO or supplier…" />
          <Select label="Status" value={status} onChange={setStatus} options={["All", "Pending", "Received"]} />
        </div>
        <Table head={["PO", "Date", "Supplier", "Items", ">Amount", "Status", ""]} empty={!rows.length}>
          {rows.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50/60">
              <Td className="font-medium text-slate-900">{p.id}</Td><Td>{fmtDate(p.date)}</Td><Td>{p.supplier}</Td>
              <Td className="max-w-56 truncate text-slate-500">{p.lines.map((l) => `${name(l.itemId)} ×${l.qty}`).join(", ")}</Td>
              <Td right>{inr(total(p.lines))}</Td><Td><Badge>{p.status}</Badge></Td>
              <Td right>{p.status === "Pending" && (
                <div className="flex items-center justify-end gap-2 font-sans">
                  <select aria-label="Receive into" value={dest[p.id] ?? "main"} onChange={(e) => setDest({ ...dest, [p.id]: e.target.value })} className="rounded-lg border border-rule bg-white px-2 py-1.5 text-xs">
                    {godowns.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                  <Btn variant="ghost" onClick={() => receivePurchase(p.id, dest[p.id] ?? "main")}>Mark received</Btn>
                </div>)}</Td>
            </tr>
          ))}
        </Table>
      </Card>
      {open && (
        <Modal title="New purchase order" onClose={() => setOpen(false)}>
          <OrderForm kind="purchase" parties={suppliers} onSubmit={(s, l) => { const r = createPurchase(s, l); if (r.ok) setOpen(false); return r.ok ? null : r.error; }} />
        </Modal>
      )}
    </>
  );
}
