import { routeFrom, site } from "@/lib/site";

export function MapEmbed({ className = "" }: { className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[var(--radius-sign)] border border-line bg-mist ${className}`}>
      <iframe title={`Map showing ${site.name} on NH 60, Suri`} src={site.maps.embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full min-h-[340px] w-full" />
    </div>
  );
}

const towns = ["Bolpur", "Rampurhat", "Dubrajpur", "Sainthia", "Nalhati", "Mohammad Bazar"];

export function VisitDetails() {
  return (
    <div>
      <dl className="border-t border-ink [&>div]:grid [&>div]:gap-x-6 [&>div]:border-b [&>div]:border-line [&>div]:py-3.5 sm:[&>div]:grid-cols-[7rem_1fr] [&_dt]:text-muted">
        <div><dt>Address</dt><dd className="font-semibold">{site.address.line1}, {site.address.line2}, {site.address.state} {site.address.pin}</dd></div>
        <div><dt>Open</dt><dd className="font-semibold">{site.hours.days}, {site.hours.time}</dd></div>
        <div><dt>Sales</dt><dd><a className="link" href={`tel:${site.phones.sales.tel}`}>{site.phones.sales.display}</a></dd></div>
        <div><dt>Service</dt><dd><a className="link" href={`tel:${site.phones.service.tel}`}>{site.phones.service.display}</a></dd></div>
      </dl>
      <p className="mt-6 font-bold">Directions from</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {towns.map((t) => (
          <li key={t}><a href={routeFrom(t)} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-[var(--radius-sign)] border border-ink bg-paper px-4 font-semibold hover:bg-ink hover:text-white">{t}</a></li>
        ))}
      </ul>
    </div>
  );
}
