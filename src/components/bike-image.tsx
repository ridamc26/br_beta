"use client";

import Image from "next/image";
import { useState } from "react";
import type { Bike } from "@/lib/catalogue";

/**
 * Official cut-out from royalenfield.com, scaled so every motorcycle fills the
 * box to the same width and stands on the same ground line.
 * If the resized image fails it tries the original, then the local photo.
 */
export function BikeImage({ bike, colour = 0, sizes, eager = false, className = "" }: {
  bike: Pick<Bike, "slug" | "name" | "crop" | "size" | "colours">; colour?: number; sizes: string; eager?: boolean; className?: string;
}) {
  const c = bike.colours[colour] ?? bike.colours[0];
  const [failed, setFailed] = useState<Record<string, number>>({});
  const step = failed[c.image] ?? 0;
  const [x0, , x1, y1] = bike.crop;
  const [w, h] = bike.size;
  const width = 100 / (x1 - x0);
  const height = width * (h / w) * 1.6; // percent of the box height; the box is 8:5
  const alt = `${bike.name} in ${c.name}`;
  const fail = () => setFailed((f) => ({ ...f, [c.image]: step + 1 }));

  return (
    <div className={`relative aspect-[8/5] ${className}`}>
      {step >= 2 ? (
        <Image src={`/photos/models/${bike.slug}.jpg`} alt={bike.name} fill sizes={sizes} className="rounded-[var(--radius-sign)] object-cover" />
      ) : (
        <Image
          key={`${c.image}-${step}`}
          src={c.image}
          alt={alt}
          width={w}
          height={h}
          sizes={sizes}
          unoptimized={step === 1}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          onError={fail}
          className="absolute max-w-none"
          style={{ width: `${width}%`, height: `${height}%`, left: `${-x0 * width}%`, bottom: `${-(1 - y1) * height}%` }}
        />
      )}
    </div>
  );
}
