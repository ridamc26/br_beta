"use client";

import { useState, type ReactNode } from "react";

type Item = { key: string; category: string; cc: number; price: number | null; weight: number | null; seat: number | null; node: ReactNode };
const sorts = {
  range: "Royal Enfield order",
  price: "Lowest price first",
  weight: "Lightest first",
  seat: "Lowest seat first",
} as const;
type Sort = keyof typeof sorts;

export function ModelBrowser({ categories, items }: { categories: { name: string; line: string }[]; items: Item[] }) {
  const [active, setActive] = useState("All");
  const [sort, setSort] = useState<Sort>("range");
  const line = categories.find((c) => c.name === active)?.line;
  const shown = items.filter((i) => active === "All" || i.category === active);
  // Motorcycles with no published figure go last.
  if (sort !== "range") shown.sort((a, b) => (a[sort] ?? Infinity) - (b[sort] ?? Infinity));

  return (
    <div>
      <div className="flex flex-col gap-4 border-b-2 border-ink pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div role="group" aria-label="Type of motorcycle" className="flex flex-wrap gap-2">
          {["All", ...categories.map((c) => c.name)].map((t) => (
            <button key={t} type="button" aria-pressed={active === t} onClick={() => setActive(t)}
              className="min-h-11 rounded-[var(--radius-sign)] border-2 border-ink px-4 font-bold hover:bg-mist aria-pressed:bg-ink aria-pressed:text-white">
              {t}
            </button>
          ))}
        </div>
        <label className="flex shrink-0 items-center gap-3 font-bold">Sort
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field w-auto min-w-52 font-normal">
            {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      <p className="mt-4 text-muted" aria-live="polite">{shown.length} {shown.length === 1 ? "motorcycle" : "motorcycles"}. {line}</p>
      <div className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((i) => <div key={i.key}>{i.node}</div>)}
      </div>
    </div>
  );
}
