"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CircleUserRound, Menu, Phone, X } from "lucide-react";
import { nav, site } from "@/lib/site";

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5 text-ink">
      <svg viewBox="0 0 30 38" className="h-9 w-auto shrink-0" aria-hidden>
        <path d="M1.5 36.5V15a13.5 13.5 0 0 1 27 0v21.5z" fill="#fff" stroke="currentColor" strokeWidth="3" />
        <path d="M3 18v-3a12 12 0 0 1 24 0v3z" fill="currentColor" />
        <text x="15" y="32" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="currentColor">BR</text>
      </svg>
      <span className="leading-none">
        <span className="block font-display text-[1.6rem] font-extrabold leading-[0.85] tracking-tight [font-stretch:82%]">Birbhum Riders</span>
        <span className="mt-1 block text-[0.78rem] font-semibold leading-none">Royal Enfield, Suri</span>
      </span>
    </span>
  );
}

export function Header() {
  const pathname = usePathname();
  // The menu is "open for this path", so moving to another page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    if (open) window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const best = nav.filter((n) => pathname === n.href || pathname.startsWith(n.href + "/")).sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-cap">
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-6">
        <Link href="/" aria-label={`${site.name}, home`} className="shrink-0"><Wordmark /></Link>

        <nav aria-label="Main" className="hidden items-center lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={best === item.href ? "page" : undefined}
              className="border-b-[3px] border-transparent px-3.5 py-2 font-bold hover:border-ink/40 aria-[current=page]:border-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <a href={`tel:${site.phones.sales.tel}`} className="hidden items-center gap-2 whitespace-nowrap font-bold xl:flex">
            <Phone className="size-4" aria-hidden /> {site.phones.sales.display}
          </a>
          <Link href="/account" className="flex items-center gap-2 font-bold"><CircleUserRound className="size-5" aria-hidden /> Account</Link>
          <Link href="/test-ride" className="btn-primary btn-small whitespace-nowrap">Book a test ride</Link>
        </div>

        <div className="flex items-center lg:hidden">
          <Link href="/account" aria-label="Account" className="inline-flex size-12 items-center justify-center"><CircleUserRound className="size-6" /></Link>
          <button
            type="button"
            className="-mr-3 inline-flex size-12 items-center justify-center"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpenOn(open ? null : pathname)}
          >
            {open ? <X className="size-7" /> : <Menu className="size-7" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto border-t-2 border-ink bg-cap lg:hidden">
          <nav aria-label="Mobile" className="container-x flex flex-col pb-32 pt-4">
            {[{ href: "/", label: "Home" }, ...nav, { href: "/book-service", label: "Book a service" }].map((item) => (
              <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} className="h-display border-b-2 border-ink/20 py-4 text-4xl aria-[current=page]:underline">
                {item.label}
              </Link>
            ))}
            <div className="mt-6 grid gap-1 font-semibold">
              <p>Sales: <a className="underline underline-offset-4" href={`tel:${site.phones.sales.tel}`}>{site.phones.sales.display}</a></p>
              <p>Service: <a className="underline underline-offset-4" href={`tel:${site.phones.service.tel}`}>{site.phones.service.display}</a></p>
              <p>{site.hours.label}</p>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
