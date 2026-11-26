"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { fmtDate, stockStatus } from "@/lib/utils";
import { Badge, Card, Modal, PageHeader, Search, Select, Table, Td } from "@/components/ui";

export default function Stock() {
  const { items, moves } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [st, setSt] = useState("All");
  const [histId, setHistId] = useState<string | null>(null);
  const hist = items.find((i) => i.sku === histId);
  const rows = items.filter((i) => (cat === "All" || i.category === cat) && (st === "All" || stockStatus(i) === st) && `${i.name} ${i.sku}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="Stock" sub="Quantities are driven by purchases and sales. Open any item for its full history." />
      <Card>
        <div className="flex flex-wrap gap-3 border-b border-rule p-4">
          <Search value={q} onChange={setQ} placeholder="Search item or SKU…" />
          <Select label="Category" value={cat} onChange={setCat} options={["All", ...new Set(items.map((i) => i.category))]} />
          <Select label="Status" value={st} onChange={setSt} options={["All", "In stock", "Low", "Out of stock"]} />
        </div>
        <Table head={["Item", "Category", ">Quantity", ">Min level", "Status", ""]} empty={!rows.length}>
          {rows.map((i) => (
            <tr key={i.sku} className="hover:bg-slate-50/60">
              <Td><p className="font-medium text-slate-900">{i.name}</p><p className="text-xs text-slate-500">{i.sku}</p></Td>
              <Td>{i.category}</Td><Td right>{i.qty} {i.unit}</Td><Td right>{i.min}</Td><Td><Badge>{stockStatus(i)}</Badge></Td>
              <Td right><button onClick={() => setHistId(i.sku)} className="text-sm font-semibold text-accent transition hover:text-accent-dark">History</button></Td>
            </tr>
          ))}
        </Table>
      </Card>
      {hist && (
        <Modal title={`${hist.name} · stock history`} onClose={() => setHistId(null)}>
          <Table head={["Date", "Type", "Reference", ">Change", ">Balance"]}>
            {moves.filter((m) => m.itemId === hist.sku).reverse().map((m) => (
              <tr key={m.id}>
                <Td>{fmtDate(m.date)}</Td><Td><Badge>{m.type}</Badge></Td><Td>{m.ref}</Td>
                <Td right className={m.qty > 0 ? "text-emerald-700" : "text-red-600"}>{m.qty > 0 ? "+" : ""}{m.qty}</Td><Td right>{m.balance}</Td>
              </tr>
            ))}
          </Table>
        </Modal>
      )}
    </>
  );
}
