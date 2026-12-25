import Link from "next/link";
import type { ReactNode } from "react";
import type { Bike } from "@/lib/catalogue";
import { rupees } from "@/lib/format";
import { BikeImage } from "./bike-image";

export function SectionHeading({ title, intro, className = "" }: { title: ReactNode; intro?: ReactNode; className?: string }) {
  return (
    <div className={`max-w-3xl ${className}`}>
      <h2 className="h-display text-[clamp(2.1rem,4.2vw,3.5rem)]">{title}</h2>
      {intro && <p className="mt-4 max-w-[62ch] text-lg text-muted">{intro}</p>}
    </div>
  );
}

/** The maroon panel at the top of every inner page, finished with the gold pinstripe. */
export function PageHero({ title, intro, children }: { title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="on-dark bg-enamel text-white">
      <div className="container-x py-12 sm:py-16">
        <h1 className="h-display max-w-4xl text-[clamp(2.5rem,6vw,4.75rem)]">{title}</h1>
        {intro && <p className="mt-5 max-w-[60ch] text-lg sm:text-xl">{intro}</p>}
        {children && <div className="mt-7">{children}</div>}
      </div>
      <div className="pb-[5px]"><div className="pinstripe" aria-hidden /></div>
    </section>
  );
}

/** "₹1,88,000" with what it means, or a plain line when there is no price. */
export function Price({ bike, className = "" }: { bike: Pick<Bike, "price">; className?: string }) {
  return <span className={className}>{bike.price ? <>From <strong className="font-bold text-ink">{rupees(bike.price)}</strong></> : "Ask us for the price"}</span>;
}

export function ModelCard({ bike, eager }: { bike: Bike; eager?: boolean }) {
  return (
    <Link href={`/motorcycles/${bike.slug}`} className="group block w-full">
      <div className="showroom px-[7%] pb-[7%] pt-[8%]">
        <BikeImage bike={bike} eager={eager} sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw" />
      </div>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="h-small text-[1.45rem] decoration-gold decoration-2 underline-offset-[6px] group-hover:underline">{bike.name}</h3>
        <Price bike={bike} className="shrink-0 text-[0.95rem] text-muted" />
      </div>
      <p className="mt-1 text-muted">{bike.note ?? `${bike.specs.engine}. ${bike.colours.length} colours.`}</p>
    </Link>
  );
}
