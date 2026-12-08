import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { site } from "@/lib/site";

export function MapEmbed({ className = "" }: { className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[var(--radius-card)] border border-line bg-panel ${className}`}>
      <iframe
        title={`Map showing ${site.name} on NH 60, Suri`}
        src={site.maps.embed}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="h-full min-h-[320px] w-full [filter:grayscale(0.35)_contrast(1.05)]"
      />
    </div>
  );
}

export function VisitDetails() {
  return (
    <ul className="space-y-6">
      <li className="flex gap-4">
        <MapPin className="mt-1 size-5 shrink-0 text-brass" aria-hidden />
        <div>
          <p className="font-semibold text-bone">Showroom & service centre</p>
          <p className="mt-1 text-ash">{site.address.line1},<br />{site.address.line2}, {site.address.state} {site.address.pin}</p>
          <a href={site.maps.directions} target="_blank" rel="noopener" className="link-arrow mt-2 text-sm">
            <Navigation className="size-4" aria-hidden /> Get directions
          </a>
        </div>
      </li>
      <li className="flex gap-4">
        <Clock className="mt-1 size-5 shrink-0 text-brass" aria-hidden />
        <div>
          <p className="font-semibold text-bone">{site.hours.days}</p>
          <p className="mt-1 text-ash">{site.hours.time}</p>
        </div>
      </li>
      <li className="flex gap-4">
        <Phone className="mt-1 size-5 shrink-0 text-brass" aria-hidden />
        <div className="grid gap-1">
          <p className="text-ash">Sales: <a className="font-semibold text-bone hover:text-brass" href={`tel:${site.phones.sales.tel}`}>{site.phones.sales.display}</a></p>
          <p className="text-ash">Service: <a className="font-semibold text-bone hover:text-brass" href={`tel:${site.phones.service.tel}`}>{site.phones.service.display}</a></p>
          <p className="text-sm text-smoke">Both numbers are on WhatsApp too.</p>
        </div>
      </li>
    </ul>
  );
}
