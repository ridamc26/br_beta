import Link from "next/link";
import { Clock, Mail, MapPin, Navigation } from "lucide-react";
import { nav, site, whatsappLink } from "@/lib/site";
import { Wordmark } from "./header";

export function Footer() {
  return (
    <footer className="border-t border-line bg-ink pb-28 lg:pb-0">
      <div className="road-line opacity-70" aria-hidden />
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Wordmark />
          <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-ash">
            Sales, service, genuine parts and accessories for Royal Enfield motorcycles in Birbhum. Serving riders from our showroom on NH 60, Suri, since {site.since}.
          </p>
        </div>

        <div>
          <h2 className="eyebrow">Explore</h2>
          <ul className="mt-5 space-y-3 text-[0.95rem]">
            {nav.map((n) => (
              <li key={n.href}><Link className="text-ash hover:text-bone" href={n.href}>{n.label}</Link></li>
            ))}
            <li><Link className="text-ash hover:text-bone" href="/test-ride">Book a test ride</Link></li>
            <li><Link className="text-ash hover:text-bone" href="/book-service">Book a service</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow">Call or WhatsApp</h2>
          <ul className="mt-5 space-y-4 text-[0.95rem]">
            <li>
              <span className="block text-sm text-smoke">Sales</span>
              <a className="text-bone hover:text-brass" href={`tel:${site.phones.sales.tel}`}>{site.phones.sales.display}</a>
              <a className="ml-3 text-sm text-ash underline-offset-4 hover:underline" href={whatsappLink("sales", "Hi Birbhum Riders, I have a sales query.")} target="_blank" rel="noopener">WhatsApp</a>
            </li>
            <li>
              <span className="block text-sm text-smoke">Service</span>
              <a className="text-bone hover:text-brass" href={`tel:${site.phones.service.tel}`}>{site.phones.service.display}</a>
              <a className="ml-3 text-sm text-ash underline-offset-4 hover:underline" href={whatsappLink("service", "Hi Birbhum Riders, I have a service query.")} target="_blank" rel="noopener">WhatsApp</a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow">Visit</h2>
          <ul className="mt-5 space-y-4 text-[0.95rem] text-ash">
            <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden /><span>{site.address.full}</span></li>
            <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden /><span>{site.hours.days}<br />{site.hours.time}</span></li>
            <li className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden /><a className="hover:text-bone" href={`mailto:${site.email}`}>{site.email}</a></li>
            <li className="flex gap-3"><Navigation className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden /><a className="hover:text-bone" href={site.maps.directions} target="_blank" rel="noopener">Get directions</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-3 py-6 text-xs leading-relaxed text-smoke md:flex-row md:items-center md:justify-between">
          <p>© {site.name}. Royal Enfield and its model names are trademarks of Royal Enfield (a unit of Eicher Motors Ltd.). This website is run by {site.name}, an authorised dealer, and is not the official Royal Enfield website.</p>
          <div className="flex shrink-0 gap-5">
            <Link className="hover:text-bone" href="/privacy">Privacy</Link>
            <Link className="hover:text-bone" href="/admin">Staff login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
