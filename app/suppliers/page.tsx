"use client";
import PartyPage from "@/components/PartyPage";
import { suppliers } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function Suppliers() {
  const { purchases } = useStore();
  return <PartyPage title="Suppliers" sub="Who you buy from and what is still on the way." parties={suppliers} docs={purchases.map((p) => ({ ...p, party: p.supplier }))} openStatus="Pending" openLabel="Awaiting" />;
}
