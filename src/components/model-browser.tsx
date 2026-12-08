"use client";

import { useState, type ReactNode } from "react";

export function ModelBrowser({
  categories,
  items,
}: {
  categories: { name: string; line: string }[];
  items: { key: string; category: string; node: ReactNode }[];
}) {
  const [active, setActive] = useState<string>("All");
  const tabs = ["All", ...categories.map((c) => c.name)];
  const line = categories.find((c) => c.name === active)?.line ?? "The full Royal Enfield line-up, available to see and test-ride in Suri.";
  const shown = items.filter((i) => active === "All" || i.category === active);

  return (
    <div>
      <div role="tablist" aria-label="Filter motorcycles by category" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {tabs.map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={active === t}
            onClick={() => setActive(t)}
            className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${
              active === t ? "border-bone bg-bone text-ink" : "border-line text-ash hover:border-bone/50 hover:text-bone"
            }`}
          >
            {t}
            <span className={`ml-2 text-xs ${active === t ? "text-ink/60" : "text-smoke"}`}>
              {t === "All" ? items.length : items.filter((i) => i.category === t).length}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-ash" aria-live="polite">{line}</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((i) => (
          <div key={i.key} className="rise flex [&>*]:flex-1">{i.node}</div>
        ))}
      </div>
    </div>
  );
}
