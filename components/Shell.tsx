"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { stockStatus } from "@/lib/utils";

const groups = [
  { title: "Overview", links: [["/", "Dashboard"]] },
  { title: "Trade", links: [["/sales", "Sales"], ["/purchases", "Purchase"]] },
  { title: "Inventory", links: [["/stock", "Stock"], ["/godowns", "Godowns"], ["/transfers", "Transfers"]] },
  { title: "Directory", links: [["/customers", "Customers"], ["/suppliers", "Suppliers"]] },
  { title: "Insight", links: [["/reports", "Reports"]] },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { items, reset } = useStore();
  const low = items.filter((i) => stockStatus(i) !== "In stock").length;
  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-slate-800 bg-slate-950 text-slate-300 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r lg:border-slate-800">
        <div className="px-6 py-5 lg:py-7">
          <p className="text-xl font-bold tracking-tight text-white">StockWise</p>
          <p className="text-xs text-slate-500">Stock &amp; trade ledger</p>
        </div>
        <nav className="flex gap-4 overflow-x-auto px-4 pb-3 lg:flex-1 lg:flex-col lg:gap-5 lg:overflow-y-auto lg:pb-0">
          {groups.map((g) => (
            <div key={g.title} className="flex shrink-0 items-center gap-1 lg:block">
              <p className="hidden px-2 pb-1 text-xs font-semibold text-slate-500 lg:block">{g.title}</p>
              {g.links.map(([href, label]) => {
                const active = href === "/" ? path === "/" : path.startsWith(href);
                return (
                  <Link key={href} href={href} aria-current={active ? "page" : undefined}
                    className={`flex items-center rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ${active ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white"}`}>
                    {label}
                    {href === "/stock" && low > 0 && <span className="ml-auto tabular-nums text-xs text-rose-400">{low}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="hidden space-y-3 border-t border-slate-800 p-4 text-xs text-slate-500 lg:block">
          <button onClick={() => confirm("Reset all demo data?") && reset()} className="text-slate-400 underline-offset-4 hover:text-white hover:underline">Reset demo data</button>
          <p>Trial build for evaluation only.<br />© AppTech Lab. All rights reserved.</p>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-10 sm:py-9">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
