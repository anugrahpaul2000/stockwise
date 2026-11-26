# StockWise: Inventory Management (trial build)

Next.js 16 + Tailwind 4, sample data in the browser (localStorage), no login.

**Workflow:** purchase received → stock up · invoice created → stock down · cancel invoice → stock restored · low stock → Dashboard alert + sidebar badge. Every change writes a stock-history row.

Modules: Dashboard, Sales, Purchase, Stock (with per-item history), Reports (CSV export).

```bash
npm install && npm run dev      # http://localhost:3000
node --experimental-strip-types scripts/check.mts   # data self-check
```

Layout: `lib/data.ts` seed · `lib/store.tsx` all business rules · `components/` UI · `app/` pages.

## Licence
Proprietary, evaluation only. See [LICENSE](LICENSE). Not licensed for production or reuse.
