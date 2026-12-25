import Link from "next/link";
import { nav, site, whatsappLink } from "@/lib/site";

export function Footer() {
  const a = "underline-offset-4 hover:underline";
  return (
    <footer className="on-dark bg-enamel-deep pb-24 text-white lg:pb-0">
      <div className="pinstripe" aria-hidden />
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
        <div>
          <p className="h-display text-3xl">{site.name}</p>
          <p lang="bn" className="mt-1.5 font-display text-xl font-semibold text-gold-light">সিউড়ি, বীরভূম</p>
          <p className="mt-4 max-w-xs text-white/80">Royal Enfield sales, service, genuine parts and accessories on NH 60 since {site.since}.</p>
        </div>
        <nav aria-label="Footer">
          <h2 className="font-bold text-gold-light">Pages</h2>
          <ul className="mt-3 space-y-2">
            {[...nav, { href: "/test-ride", label: "Book a test ride" }, { href: "/book-service", label: "Book a service" }, { href: "/account", label: "Your account" }].map((n) => (
              <li key={n.href}><Link className={a} href={n.href}>{n.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="font-bold text-gold-light">Call or WhatsApp</h2>
          <ul className="mt-3 space-y-4">
            {(["sales", "service"] as const).map((l) => (
              <li key={l}>
                <span className="block text-white/80">{l === "sales" ? "Sales" : "Service"}</span>
                <a className={`font-bold ${a}`} href={`tel:${site.phones[l].tel}`}>{site.phones[l].display}</a>
                <br />
                <a className="underline underline-offset-4" href={whatsappLink(l, `Hi Birbhum Riders, I have a ${l} question.`)} target="_blank" rel="noopener">WhatsApp {l}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-bold text-gold-light">Visit</h2>
          <address className="mt-3 not-italic text-white/90">{site.address.line1},<br />{site.address.line2},<br />{site.address.state} {site.address.pin}</address>
          <p className="mt-3 text-white/90">{site.hours.label}</p>
          <p className="mt-3"><a className="underline underline-offset-4" href={site.maps.directions} target="_blank" rel="noopener">Get directions</a></p>
          <p className="mt-1 break-words"><a className="underline underline-offset-4" href={`mailto:${site.email}`}>{site.email}</a></p>
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="container-x flex flex-col gap-3 py-6 text-sm text-white/75 md:flex-row md:justify-between md:gap-10">
          <p className="max-w-3xl">Run by {site.name}, an authorised dealer. This is not the official Royal Enfield website. Royal Enfield and its model names and images belong to Royal Enfield, a unit of Eicher Motors Ltd.</p>
          <p className="flex shrink-0 gap-5"><Link className="underline underline-offset-4" href="/privacy">Privacy</Link><Link className="underline underline-offset-4" href="/admin">Staff</Link></p>
        </div>
      </div>
    </footer>
  );
}
