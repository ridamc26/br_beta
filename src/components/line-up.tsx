"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Bike } from "@/lib/catalogue";
import { specRows } from "@/lib/specs";
import { BikeImage, BikeStage } from "./bike-image";
import { Price } from "./ui";

export function ColourPicker({ bike, value, onChange }: { bike: Pick<Bike, "colours" | "name">; value: number; onChange: (i: number) => void }) {
  return (
    <fieldset>
      <legend className="mb-1 text-muted">Colour: <strong className="text-ink">{bike.colours[value]?.name}</strong></legend>
      <div className="-ml-2 flex flex-wrap">
        {bike.colours.map((c, i) => (
          <button key={c.name} type="button" title={c.name} aria-label={c.name} aria-pressed={i === value} onClick={() => onChange(i)} className="group grid size-11 place-items-center">
            <span className="block size-7 rounded-full border border-ink/40 outline-offset-[3px] group-aria-pressed:outline-[3px] group-aria-pressed:outline-ink" style={{ background: c.hex }} />
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Try every motorcycle in one place: pick it below, then pick a colour. */
export function LineUp({ bikes }: { bikes: Bike[] }) {
  const [slug, setSlug] = useState(bikes[0]?.slug);
  const [colour, setColour] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const bike = bikes.find((b) => b.slug === slug) ?? bikes[0];
  if (!bike) return null;
  const pick = (i: number) => {
    const b = bikes[(i + bikes.length) % bikes.length];
    setSlug(b.slug);
    setColour(0);
    const el = strip.current?.querySelector<HTMLElement>(`[data-slug="${b.slug}"]`);
    if (el && strip.current) strip.current.scrollTo({ left: el.offsetLeft - strip.current.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
    return el;
  };

  return (
    <div>
      <div className="grid items-center gap-8 lg:grid-cols-[1.65fr_1fr] lg:gap-14">
        <div className="relative pt-[3%]">
          <div className="stone absolute inset-x-[20%] bottom-[12%] top-0 bg-cap" aria-hidden />
          <BikeStage bike={bike} colour={colour} sizes="(min-width: 1024px) 60vw, 100vw" />
        </div>
        <div aria-live="polite">
          <h3 className="h-display text-[clamp(2.6rem,5vw,4.2rem)]">{bike.name}</h3>
          <Price bike={bike} className="mt-2 block text-lg text-muted" />
          <dl className="mt-5 grid grid-cols-2 gap-x-6 border-t-2 border-ink">
            {specRows(bike).slice(0, 6).map(([k, v]) => (
              <div key={k} className="border-b border-line py-2.5"><dt className="text-sm text-muted">{k}</dt><dd className="font-bold leading-snug">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-5"><ColourPicker bike={bike} value={colour} onChange={setColour} /></div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={`/test-ride?model=${bike.slug}`} className="btn-primary">Book a test ride</Link>
            <Link href={`/motorcycles/${bike.slug}`} className="btn-ghost">See the {bike.name}</Link>
          </div>
        </div>
      </div>

      <div ref={strip} role="radiogroup" aria-label="Choose a motorcycle" className="relative -mx-5 mt-10 flex snap-x gap-2 overflow-x-auto border-y border-line px-5 py-4 [scrollbar-width:thin] sm:mx-0 sm:px-0">
        {bikes.map((b, i) => (
          <button
            key={b.slug}
            data-slug={b.slug}
            role="radio"
            type="button"
            aria-checked={b.slug === bike.slug}
            tabIndex={b.slug === bike.slug ? 0 : -1}
            onClick={() => pick(i)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (d) { e.preventDefault(); pick(i + d)?.focus({ preventScroll: true }); }
            }}
            className="w-36 shrink-0 snap-center rounded-[var(--radius-sign)] p-2.5 text-left hover:bg-mist aria-checked:bg-cap"
          >
            <BikeImage bike={b} sizes="160px" />
            <span className="mt-2 block text-sm font-bold leading-tight">{b.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
