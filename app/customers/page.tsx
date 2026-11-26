"use client";
import PartyPage from "@/components/PartyPage";
import { customers } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function Customers() {
  const { sales } = useStore();
  return <PartyPage title="Customers" sub="Who you sell to, what they have bought, and what is still unpaid." parties={customers} docs={sales.map((s) => ({ ...s, party: s.customer }))} openStatus="Pending" openLabel="Unpaid" />;
}
