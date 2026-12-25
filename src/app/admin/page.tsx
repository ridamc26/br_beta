import { Suspense } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { cleanFilters, day, listEnquiries, stats, when } from "@/lib/admin-data";
import { kinds, type Kind } from "@/lib/enquiry";
import { StaffShell } from "./shell";
import { StatusBadge, StatusButtons, statusLabels } from "./status";

export default function AdminPage(props: PageProps<"/admin">) {
  return (
    <StaffShell current="/admin">
      <Suspense fallback={<p className="text-muted">Loading enquiries</p>}><Dashboard searchParams={props.searchParams} /></Suspense>
    </StaffShell>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  await requireStaff();
  const sp = await searchParams;
  const f = cleanFilters(sp);
  const status = f.status ?? "new";
  const [rows, s] = await Promise.all([listEnquiries({ ...f, status }), stats()]);

  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { status, kind: f.kind, q: f.q, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    return `/admin?${p.toString()}`;
  };
  const exportHref = `/admin/export?${new URLSearchParams(Object.entries({ status, kind: f.kind ?? "", q: f.q ?? "" }).filter(([, v]) => v)).toString()}`;

  return (
    <>
      {sp.deleted && <p role="status" className="mb-6 border-l-4 border-ok bg-ok/8 px-4 py-3 font-semibold text-ok">Enquiry deleted.</p>}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="h-display text-4xl sm:text-5xl">Enquiries</h1>
          <p className="mt-1 text-muted">Test rides, service bookings and questions from the website.</p>
        </div>
        <a href={exportHref} className="btn-ghost btn-small"><Download className="size-4" aria-hidden /> Download for Excel</a>
      </div>

      <dl className="mt-6 grid grid-cols-2 border-y-2 border-ink lg:grid-cols-4 lg:[&>div+div]:border-l lg:[&>div+div]:border-line lg:[&>div+div]:pl-6">
        {[["New, not contacted", s.new], ["Received today", s.today], ["Last 7 days", s.week], ["All time", s.total]].map(([label, n]) => (
          <div key={String(label)} className="py-3"><dt className="text-muted">{label}</dt><dd className="font-display text-4xl font-bold leading-none">{String(n)}</dd></div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
          {[...Object.entries(statusLabels), ["all", "All"]].map(([v, l]) => (
            <Link key={v} href={qs({ status: v })} aria-current={status === v ? "page" : undefined}
              className="min-h-11 content-center rounded-[var(--radius-sign)] border-2 border-ink px-3.5 font-bold hover:bg-mist aria-[current=page]:bg-ink aria-[current=page]:text-white">
              {l}
            </Link>
          ))}
        </nav>
        <form action="/admin" className="flex flex-col gap-2 sm:flex-row">
          <input type="hidden" name="status" value={status} />
          <select name="kind" defaultValue={f.kind ?? ""} className="field sm:w-48" aria-label="Type">
            <option value="">All types</option>
            {Object.entries(kinds).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <div className="relative">
            <input name="q" defaultValue={f.q} placeholder="Name, mobile, model, reg no." className="field sm:w-72" aria-label="Search" />
          </div>
          <button className="btn-primary">Apply</button>
        </form>
      </div>

      {rows.length === 0 ? (
        <p className="mt-6 border-t-2 border-ink pt-4 text-lg">{status === "new" ? "Nothing new. Every enquiry has been contacted." : "Nothing here. Try a different filter."}</p>
      ) : (
        <ul className="mt-6 border-t-2 border-ink">
          {rows.map((r) => (
            <li key={r.id} className="grid gap-x-8 gap-y-3 border-b border-line py-5 lg:grid-cols-[1.2fr_1fr_1.1fr_auto] lg:items-center">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><StatusBadge status={r.status} /><strong>{kinds[r.kind as Kind] ?? r.kind}</strong><span className="text-sm text-muted">#{r.id}, {when(r.created_at)}</span></p>
                <Link href={`/admin/enquiries/${r.id}`} className="h-small mt-1 block truncate text-2xl hover:underline">{r.name}</Link>
                <a href={`tel:+91${r.phone}`} className="hover:underline">+91 {r.phone.replace(/(\d{5})(\d{5})/, "$1 $2")}</a>
              </div>
              <div>
                {r.model && <p className="font-bold">{r.model}</p>}
                {r.reg_number && <p>{r.reg_number}</p>}
                {r.service_type && <p className="text-muted">{r.service_type}</p>}
              </div>
              <div>
                {r.status === "confirmed" && r.confirmed_date ? <p className="font-bold text-ok">Booked for {day(r.confirmed_date)}, {r.confirmed_time}</p>
                  : r.preferred_date && <p>Wants {day(r.preferred_date)}{r.preferred_time ? `, ${r.preferred_time}` : ""}</p>}
                {r.message && <p className="line-clamp-2 text-muted">{r.message}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                <a href={`https://wa.me/91${r.phone}`} target="_blank" rel="noopener" className="btn-wa btn-small">WhatsApp</a>
                <StatusButtons id={r.id} status={r.status} />
                <Link href={`/admin/enquiries/${r.id}`} className="btn-primary btn-small">Open</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
      {rows.length === 200 && <p className="mt-4 text-sm text-muted">Showing the latest 200. Use search or filters, or download for Excel, to see more.</p>}
    </>
  );
}
