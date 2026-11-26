"use client";
import { useState } from "react";
import { contacts, type Line } from "@/lib/data";
import { fmtDate, inr, total } from "@/lib/utils";
import { Card, Modal, PageHeader, Search, Table, Td, Badge } from "./ui";

type Doc = { id: string; date: string; party: string; lines: Line[]; status: string };

/** Customers and Suppliers share one layout: a party list derived from its documents. */
export default function PartyPage({ title, sub, parties, docs, openStatus, openLabel }: { title: string; sub: string; parties: string[]; docs: Doc[]; openStatus: string; openLabel: string }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const live = docs.filter((d) => d.status !== "Cancelled");
  const rows = parties.filter((p) => `${p} ${contacts[p]?.city}`.toLowerCase().includes(q.toLowerCase()));
  const of = (p: string) => live.filter((d) => d.party === p);
  return (
    <>
      <PageHeader title={title} sub={sub} />
      <Card>
        <div className="border-b border-rule p-4"><Search value={q} onChange={setQ} placeholder="Search name or city…" /></div>
        <Table head={["Name", "City", "Phone", ">Orders", ">Total", `>${openLabel}`, ""]} empty={!rows.length}>
          {rows.map((p) => (
            <tr key={p}>
              <Td className="font-medium text-slate-900">{p}</Td><Td>{contacts[p]?.city}</Td><Td className="tabular-nums">{contacts[p]?.phone}</Td>
              <Td right>{of(p).length}</Td><Td right>{inr(of(p).reduce((a, d) => a + total(d.lines), 0))}</Td>
              <Td right className="text-amber-800">{inr(of(p).filter((d) => d.status === openStatus).reduce((a, d) => a + total(d.lines), 0))}</Td>
              <Td right><button onClick={() => setSel(p)} className="font-sans text-sm font-semibold text-accent transition hover:text-accent-dark">Orders</button></Td>
            </tr>
          ))}
        </Table>
      </Card>
      {sel && (
        <Modal title={sel} onClose={() => setSel(null)}>
          <Table head={["Document", "Date", ">Amount", "Status"]} empty={!docs.some((d) => d.party === sel)}>
            {docs.filter((d) => d.party === sel).map((d) => <tr key={d.id}><Td className="font-medium text-slate-900">{d.id}</Td><Td>{fmtDate(d.date)}</Td><Td right>{inr(total(d.lines))}</Td><Td><Badge>{d.status}</Badge></Td></tr>)}
          </Table>
        </Modal>
      )}
    </>
  );
}
