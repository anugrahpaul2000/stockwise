"use client";
import { useState } from "react";
import { godownName, godowns } from "@/lib/data";
import { useStore } from "@/lib/store";
import { fmtDate } from "@/lib/utils";
import { Badge, Btn, Card, Modal, PageHeader, Search, Table, Td, field } from "@/components/ui";

const L = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="block text-sm font-medium text-slate-700">{t}<div className="mt-1.5">{children}</div></label>;

function TransferForm({ onDone }: { onDone: () => void }) {
  const { items, createTransfer } = useStore();
  const [sku, setSku] = useState(items[0].sku);
  const [from, setFrom] = useState(godowns[0].id);
  const [to, setTo] = useState(godowns[1].id);
  const [qty, setQty] = useState(1);
  const [err, setErr] = useState<string | null>(null);
  const it = items.find((i) => i.sku === sku)!;
  return (
    <form onSubmit={(e) => { e.preventDefault(); const r = createTransfer(sku, from, to, qty); if (r.ok) onDone(); else setErr(r.error); }} className="space-y-4">
      <L t="Item"><select value={sku} onChange={(e) => setSku(e.target.value)} className={field}>{items.map((i) => <option key={i.sku} value={i.sku}>{i.name}</option>)}</select></L>
      <div className="grid gap-4 sm:grid-cols-2">
        <L t="From"><select value={from} onChange={(e) => setFrom(e.target.value)} className={field}>{godowns.map((g) => <option key={g.id} value={g.id}>{g.name} ({it.loc[g.id]})</option>)}</select></L>
        <L t="To"><select value={to} onChange={(e) => setTo(e.target.value)} className={field}>{godowns.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></L>
      </div>
      <L t="Quantity"><input type="number" min={1} max={it.loc[from]} value={qty} onChange={(e) => setQty(Math.max(0, +e.target.value))} className={field} /></L>
      {err && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
      <div className="flex justify-end border-t border-rule pt-4"><Btn type="submit">Record transfer</Btn></div>
    </form>
  );
}

export default function Transfers() {
  const { transfers, items } = useStore();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const name = (sku: string) => items.find((i) => i.sku === sku)?.name ?? sku;
  const rows = transfers.filter((t) => `${t.id} ${name(t.itemId)}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="Transfers" sub="Move stock between godowns. Totals don't change, locations do." action={<Btn onClick={() => setOpen(true)}>+ New transfer</Btn>} />
      <Card>
        <div className="border-b border-rule p-4"><Search value={q} onChange={setQ} placeholder="Search transfer or item…" /></div>
        <Table head={["Transfer", "Date", "Item", "From", "To", ">Qty", "Status"]} empty={!rows.length}>
          {rows.map((t) => (
            <tr key={t.id}>
              <Td className="font-medium text-slate-900">{t.id}</Td><Td>{fmtDate(t.date)}</Td><Td>{name(t.itemId)}</Td>
              <Td>{godownName(t.from)}</Td><Td>{godownName(t.to)}</Td><Td right>{t.qty}</Td><Td><Badge>Received</Badge></Td>
            </tr>
          ))}
        </Table>
      </Card>
      {open && <Modal title="New stock transfer" onClose={() => setOpen(false)}><TransferForm onDone={() => setOpen(false)} /></Modal>}
    </>
  );
}
