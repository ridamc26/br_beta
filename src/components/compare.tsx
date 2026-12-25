"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { Bike } from "@/lib/catalogue";
import { rupees } from "@/lib/format";
import { BikeImage } from "./bike-image";

const rows: { label: string; text: (b: Bike) => string | null; value?: (b: Bike) => number | null; best?: "low" | "high" }[] = [
  { label: "Starting price", text: (b) => (b.price ? rupees(b.price) : null), value: (b) => b.price, best: "low" },
  { label: "Engine", text: (b) => b.specs.engine },
  { label: "Power", text: (b) => b.specs.power },
  { label: "Torque", text: (b) => b.specs.torque, value: (b) => (b.specs.torque ? parseFloat(b.specs.torque) : null), best: "high" },
  { label: "Gearbox", text: (b) => b.specs.gearbox },
  { label: "Seat height", text: (b) => (b.specs.seat ? `${b.specs.seat} mm` : null), value: (b) => b.specs.seat, best: "low" },
  { label: "Kerb weight", text: (b) => (b.specs.kerb ? `${b.specs.kerb} kg` : null), value: (b) => b.specs.kerb, best: "low" },
  { label: "Fuel tank", text: (b) => (b.specs.fuel ? `${b.specs.fuel} litres` : null), value: (b) => b.specs.fuel, best: "high" },
  { label: "Ground clearance", text: (b) => (b.specs.clearance ? `${b.specs.clearance} mm` : null), value: (b) => b.specs.clearance, best: "high" },
  { label: "Colours", text: (b) => String(b.colours.length) },
  { label: "Good for", text: (b) => b.goodFor.join(", ") },
];
const tag: Record<string, string> = { "Starting price": "lowest", Torque: "most", "Seat height": "lowest", "Kerb weight": "lightest", "Fuel tank": "largest", "Ground clearance": "highest" };

/** The choice lives in the address, so a comparison can be shared on WhatsApp. */
export function Compare({ bikes }: { bikes: Bike[] }) {
  const router = useRouter();
  const asked = (useSearchParams().get("bikes") ?? "classic-350,hunter-350").split(",");
  const chosen = [...new Set(asked)].map((s) => bikes.find((b) => b.slug === s)).filter((b): b is Bike => b !== undefined).slice(0, 3);
  const go = (slugs: string[]) => router.replace(`/motorcycles/compare?bikes=${slugs.join(",")}`, { scroll: false });
  const set = (i: number, slug: string) => {
    const next = chosen.map((b) => b.slug);
    if (slug) next[i] = slug;
    else next.splice(i, 1);
    go([...new Set(next)]);
  };
  const slots = Math.min(3, chosen.length + 1);

  return (
    <div className="-mx-5 overflow-x-auto px-5">
      <table className="w-full min-w-[31rem] table-fixed border-collapse text-left">
        <caption className="sr-only">Motorcycle comparison</caption>
        <colgroup><col className="w-[5.5rem] sm:w-44" />{Array.from({ length: slots }, (_, i) => <col key={i} />)}</colgroup>
        <thead>
          <tr className="align-bottom">
            <td />
            {Array.from({ length: slots }, (_, i) => {
              const b = chosen[i];
              return (
                <th key={i} scope="col" className="px-1.5 pb-4 font-normal sm:px-5">
                  {b && <div className="relative mb-3 pt-[6%]"><div className="stone absolute inset-x-[17%] bottom-[9%] top-0 bg-cap" aria-hidden /><BikeImage bike={b} sizes="(min-width: 1024px) 360px, 50vw" /></div>}
                  <select aria-label={`Motorcycle ${i + 1}`} value={b?.slug ?? ""} onChange={(e) => set(i, e.target.value)} className="field px-2 text-sm font-bold sm:px-3.5 sm:text-base">
                    <option value="">{b ? "Remove" : "Add a motorcycle"}</option>
                    {bikes.map((x) => <option key={x.slug} value={x.slug} disabled={x.slug !== b?.slug && chosen.includes(x)}>{x.name}</option>)}
                  </select>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="border-t-2 border-ink">
          {rows.map((r) => {
            const nums = chosen.map((b) => r.value?.(b) ?? null).filter((n): n is number => n !== null);
            const best = r.best && new Set(nums).size > 1 ? (r.best === "low" ? Math.min(...nums) : Math.max(...nums)) : null;
            return (
              <tr key={r.label} className="border-b border-line align-top">
                <th scope="row" className="py-3.5 pr-1 text-sm font-normal text-muted sm:text-base">{r.label}</th>
                {Array.from({ length: slots }, (_, i) => {
                  const b = chosen[i];
                  if (!b) return <td key={i} />;
                  const t = r.text(b);
                  return <td key={i} className="px-1.5 py-3.5 font-bold sm:px-5">{t ?? <span className="font-normal text-faint">Not published</span>}{best !== null && r.value?.(b) === best && <span className="ml-2 inline-block bg-cap px-1.5 text-sm">{tag[r.label]}</span>}</td>;
                })}
              </tr>
            );
          })}
          <tr><td />{chosen.map((b) => <td key={b.slug} className="px-1.5 py-5 sm:px-5"><Link className="link" href={`/motorcycles/${b.slug}`}>See the {b.name}</Link></td>)}</tr>
        </tbody>
      </table>
    </div>
  );
}
