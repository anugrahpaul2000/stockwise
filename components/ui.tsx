"use client";
import { useEffect, type ReactNode } from "react";

const tone = {
  green: ["text-emerald-800", "bg-emerald-700"],
  amber: ["text-amber-800", "bg-amber-600"],
  red: ["text-red-800", "bg-red-600"],
  stone: ["text-slate-600", "bg-slate-400"],
  ink: ["text-slate-900", "bg-slate-800"],
};
const statusTone: Record<string, keyof typeof tone> = {
  Paid: "green", Received: "green", "In stock": "green", Purchase: "green", Pending: "amber", Low: "amber",
  "Out of stock": "red", Sale: "ink", Transfer: "ink", Cancelled: "stone", "Sale cancelled": "stone", Opening: "stone",
};
export const Badge = ({ children }: { children: string }) => {
  const [text, dot] = tone[statusTone[children] ?? "stone"];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />{children}
    </span>
  );
};

export const Card = ({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`rounded-2xl border border-rule bg-white shadow-sm ${className}`}>
    {title && (
      <header className="flex items-center justify-between border-b border-rule px-5 py-3.5">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </header>
    )}
    {children}
  </section>
);

export const PageHeader = ({ title, sub, action }: { title: string; sub: string; action?: ReactNode }) => (
  <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-slate-600">{sub}</p>
    </div>
    {action}
  </div>
);

export const Link2 = "text-sm font-semibold text-accent transition hover:text-accent-dark";

export const Btn = ({ variant = "primary", className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" }) => (
  <button
    {...p}
    className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 ${
      variant === "primary" ? "bg-accent text-white shadow-sm hover:bg-accent-dark hover:shadow-md" : "border border-rule bg-white text-slate-700 shadow-sm hover:bg-slate-50"
    } ${className}`}
  />
);

export const field = "w-full rounded-xl border border-rule bg-white px-3.5 py-2 text-sm transition placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10";

export const Search = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) => (
  <input type="search" aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${field} sm:max-w-xs`} />
);

export const Select = ({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: string[]; label: string }) => (
  <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${field} w-auto`}>
    {options.map((o) => <option key={o}>{o}</option>)}
  </select>
);

/** Prefix a head label with ">" to right-align it. */
export const Table = ({ head, children, empty }: { head: string[]; children: ReactNode; empty?: boolean }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="border-b border-rule text-xs font-semibold text-slate-500">
          {head.map((h) => <th key={h} className={`px-5 py-3 font-medium ${h.startsWith(">") ? "text-right" : ""}`}>{h.replace(">", "")}</th>)}
        </tr>
      </thead>
      <tbody className="divide-y divide-rule/70 [&>tr]:transition-colors [&>tr:hover]:bg-slate-50">{children}</tbody>
    </table>
    {empty && <p className="px-5 py-10 text-center text-sm text-slate-500">Nothing matches your filters.</p>}
  </div>
);
export const Td = ({ children, right, className = "" }: { children: ReactNode; right?: boolean; className?: string }) => (
  <td className={`px-5 py-3 text-slate-700 ${right ? "text-right tabular-nums" : ""} ${className}`}>{children}</td>
);

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 pt-[8vh] backdrop-blur-[2px] fade" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()} className="pop w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-rule px-6 py-4">
          <h2 className="text-base font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900">✕</button>
        </header>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

/** Ledger-style figure. Render inside <StatRow>. */
export const Stat = ({ label, value, hint, accent }: { label: string; value: string; hint?: string; accent?: boolean }) => (
  <div className="rounded-2xl border border-rule bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
    <p className="text-xs font-semibold text-slate-500">{label}</p>
    <p className={`mt-2 tabular-nums text-2xl font-semibold ${accent ? "text-red-700" : ""}`}>{value}</p>
    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
  </div>
);
export const StatRow = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{children}</div>
);
