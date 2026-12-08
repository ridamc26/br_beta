"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { nav, site } from "@/lib/site";

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex flex-col leading-none">
      <span className="font-display text-[1.45rem] font-bold uppercase tracking-[0.04em] text-bone">
        Birbhum <span className="text-brass">Riders</span>
      </span>
      {!compact && (
        <span className="mt-1 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-ash">
          Authorised Royal Enfield Dealer
        </span>
      )}
    </span>
  );
}

export function Header() {
  const pathname = usePathname();
  // Menu is "open for this path"; navigating to another page closes it automatically.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || open ? "border-line bg-ink/90 backdrop-blur-xl" : "border-transparent bg-ink/40 backdrop-blur-md"
      }`}
    >
      <div className="container-x flex h-[72px] items-center justify-between gap-6">
        <Link href="/" aria-label={`${site.name}, home`} className="shrink-0">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`relative rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors ${
                isActive(item.href) ? "text-bone" : "text-ash hover:text-bone"
              }`}
            >
              {item.label}
              {isActive(item.href) && (
                <span className="absolute inset-x-4 -bottom-[3px] h-[2px] rounded bg-brass" aria-hidden />
              )}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a href={`tel:${site.phones.sales.tel}`} className="flex items-center gap-2 text-sm font-medium text-ash hover:text-bone">
            <Phone className="size-4 text-brass" aria-hidden />
            {site.phones.sales.display}
          </a>
          <Link href="/book-service" className="btn-ghost !px-5 !py-2.5 text-sm">Book service</Link>
          <Link href="/test-ride" className="btn-primary !px-5 !py-2.5 text-sm">Book a test ride</Link>
        </div>

        <button
          type="button"
          className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-bone hover:bg-white/5 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-ink lg:hidden">
          <nav aria-label="Mobile" className="container-x flex h-[calc(100dvh-72px)] flex-col gap-1 overflow-y-auto py-6">
            {[{ href: "/", label: "Home" }, ...nav].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className="h-display border-b border-line py-4 text-3xl text-bone aria-[current=page]:text-brass"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-8 grid gap-3">
              <Link href="/test-ride" className="btn-primary">Book a test ride</Link>
              <Link href="/book-service" className="btn-ghost">Book a service</Link>
            </div>
            <div className="mt-8 space-y-1 text-sm text-ash">
              <p>Sales: <a className="text-bone" href={`tel:${site.phones.sales.tel}`}>{site.phones.sales.display}</a></p>
              <p>Service: <a className="text-bone" href={`tel:${site.phones.service.tel}`}>{site.phones.service.display}</a></p>
              <p>{site.hours.label}</p>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
