"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import type { Bike } from "@/lib/catalogue";

/**
 * An official picture. If the resized copy fails it asks royalenfield.com for
 * the original, and if that fails it shows the local photo.
 */
function Official({ src, slug, name, ...rest }: { src: string; slug: string; name: string } & Omit<ImageProps, "src">) {
  const [failed, setFailed] = useState<Record<string, number>>({});
  const step = failed[src] ?? 0;
  if (step >= 2) return <Image src={`/photos/models/${slug}.jpg`} alt={name} fill sizes={rest.sizes} className="rounded-[var(--radius-sign)] object-cover" />;
  return <Image {...rest} key={`${src}-${step}`} src={src} alt={rest.alt} unoptimized={step === 1} onError={() => setFailed((f) => ({ ...f, [src]: step + 1 }))} />;
}

/** Plain side view, for lists. */
export function BikeImage({ bike, sizes, eager = false, className = "" }: { bike: Pick<Bike, "slug" | "name" | "cutout">; sizes: string; eager?: boolean; className?: string }) {
  return (
    <div className={`relative aspect-[14/9] ${className}`}>
      <Official src={bike.cutout} slug={bike.slug} name={bike.name} alt={bike.name} fill sizes={sizes} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} className="object-contain object-bottom" />
    </div>
  );
}

/**
 * One colour on a turntable. Some official shots come with a black platform and
 * some without, so the ones without stand on a matching platform drawn here.
 */
export function BikeStage({ bike, colour, sizes, eager = false }: { bike: Bike; colour: number; sizes: string; eager?: boolean }) {
  const c = bike.colours[colour] ?? bike.colours[0];
  const [x0, , x1, y1] = bike.crop;
  const [w, h] = bike.size;
  const width = 100 / (x1 - x0);
  const height = width * (h / w) * 1.6; // percent of the box height; the box is 8:5
  return (
    <div className="relative aspect-[8/5]">
      {!bike.platform && <div className="absolute inset-x-0 bottom-0 h-[31%] rounded-[50%] border-b-[3px] bg-black" style={{ borderColor: c.hex }} aria-hidden />}
      <div className={bike.platform ? "absolute inset-0" : "absolute inset-x-[8%] bottom-[11%] aspect-[8/5]"}>
        <Official
          src={c.image} slug={bike.slug} name={bike.name} alt={`${bike.name} in ${c.name}`} width={w} height={h} sizes={sizes}
          loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} className="absolute max-w-none"
          style={{ width: `${width}%`, height: `${height}%`, left: `${-x0 * width}%`, bottom: `${-(1 - y1) * height}%` }}
        />
      </div>
    </div>
  );
}
