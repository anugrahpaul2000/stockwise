"use client";
import { useState } from "react";
import { customers, type SaleStatus } from "@/lib/data";
import { useStore } from "@/lib/store";
import { fmtDate, inr, total } from "@/lib/utils";
import { Badge, Btn, Card, Modal, PageHeader, Search, Select, Table, Td } from "@/components/ui";
import OrderForm from "@/components/OrderForm";

export default function Sales() {
  const { sales, items, createSale, setSaleStatus } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [open, setOpen] = useState(false);
  const [viewId, setViewId] = useState<string | null>(null);
  const view = sales.find((s) => s.id === viewId);
  const rows = sales.filter((s) => (status === "All" || s.status === status) && `${s.id} ${s.customer}`.toLowerCase().includes(q.toLowerCase()));
  const name = (id: string) => items.find((i) => i.sku === id)?.name;

  return (
    <>
      <PageHeader title="Sales" sub="Invoices reduce stock the moment they are created." action={<Btn onClick={() => setOpen(true)}>+ New invoice</Btn>} />
      <Card>
        <div className="flex flex-wrap gap-3 border-b border-rule p-4">
          <Search value={q} onChange={setQ} placeholder="Search invoice or customer…" />
          <Select label="Status" value={status} onChange={setStatus} options={["All", "Paid", "Pending", "Cancelled" satisfies SaleStatus]} />
        </div>
        <Table head={["Invoice", "Date", "Customer", ">Amount", "Status", ""]} empty={!rows.length}>
          {rows.map((s) => (
            <tr key={s.id} className="hover:bg-slate-50/60">
              <Td className="font-medium text-slate-900">{s.id}</Td><Td>{fmtDate(s.date)}</Td><Td>{s.customer}</Td>
              <Td right>{inr(total(s.lines))}</Td><Td><Badge>{s.status}</Badge></Td>
              <Td right><button onClick={() => setViewId(s.id)} className="text-sm font-semibold text-accent transition hover:text-accent-dark">View</button></Td>
            </tr>
          ))}
        </Table>
      </Card>

      {open && (
        <Modal title="New sales invoice" onClose={() => setOpen(false)}>
          <OrderForm kind="sale" parties={customers} onSubmit={(c, l) => { const r = createSale(c, l); if (r.ok) setOpen(false); return r.ok ? null : r.error; }} />
        </Modal>
      )}
      {view && (
        <Modal title={`${view.id} · ${view.customer}`} onClose={() => setViewId(null)}>
          <Table head={["Item", ">Qty", ">Rate", ">Amount"]}>
            {view.lines.map((l, n) => <tr key={n}><Td>{name(l.itemId)}</Td><Td right>{l.qty}</Td><Td right>{inr(l.rate)}</Td><Td right>{inr(l.qty * l.rate)}</Td></tr>)}
          </Table>
          <div className="mt-4 flex items-center justify-between">
            <p className="font-semibold">{inr(total(view.lines))} <span className="ml-2 align-middle"><Badge>{view.status}</Badge></span></p>
            <div className="flex gap-2">
              {view.status === "Pending" && <Btn onClick={() => setSaleStatus(view.id, "Paid")}>Mark paid</Btn>}
              {view.status !== "Cancelled" && <Btn variant="ghost" onClick={() => confirm("Cancel invoice and return stock?") && setSaleStatus(view.id, "Cancelled")}>Cancel &amp; restock</Btn>}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
