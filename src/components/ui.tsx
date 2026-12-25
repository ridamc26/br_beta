import Link from "next/link";
import type { ReactNode } from "react";
import type { Bike } from "@/lib/catalogue";
import { rupees } from "@/lib/format";
import { BikeImage } from "./bike-image";

export function SectionHeading({ title, intro, as: Tag = "h2", className = "" }: { title: ReactNode; intro?: ReactNode; as?: "h1" | "h2"; className?: string }) {
  return (
    <div className={`max-w-3xl ${className}`}>
      <Tag className="h-display text-[clamp(2.5rem,5.6vw,4.5rem)]">{title}</Tag>
      {intro && <p className="mt-4 max-w-[62ch] text-lg text-muted">{intro}</p>}
    </div>
  );
}

/** The yellow cap at the top of every inner page. */
export function PageHero({ title, intro, children }: { title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="border-b-2 border-ink bg-cap">
      <div className="container-x py-12 sm:py-16">
        <h1 className="h-display max-w-4xl text-[clamp(3rem,8vw,6.2rem)]">{title}</h1>
        {intro && <p className="mt-5 max-w-[60ch] text-lg sm:text-xl">{intro}</p>}
        {children && <div className="mt-7">{children}</div>}
      </div>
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
      <div className="relative px-1 pt-[6%]">
        <div className="stone absolute inset-x-[17%] bottom-[9%] top-0 bg-mist transition-colors duration-200 group-hover:bg-cap" aria-hidden />
        <BikeImage bike={bike} eager={eager} sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw" />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4 border-t-2 border-ink pt-3">
        <h3 className="h-small text-2xl group-hover:underline group-hover:underline-offset-4">{bike.name}</h3>
        <Price bike={bike} className="shrink-0 text-[0.95rem] text-muted" />
      </div>
      <p className="mt-1 text-muted">{bike.note ?? `${bike.specs.engine}. ${bike.colours.length} colours.`}</p>
    </Link>
  );
}
