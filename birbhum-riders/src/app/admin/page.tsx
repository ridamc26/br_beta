import { Suspense } from "react";
import Link from "next/link";
import { Download, Inbox, LogOut, Search } from "lucide-react";
import { logout } from "@/app/actions/admin";
import { Wordmark } from "@/components/header";
import { requireStaff } from "@/lib/auth";
import { cleanFilters, day, listEnquiries, stats, when } from "@/lib/admin-data";
import { kinds, type Kind } from "@/lib/enquiry";
import { StatusBadge, StatusButtons } from "./status";

export default function AdminPage(props: PageProps<"/admin">) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-ink/90 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Link href="/admin"><Wordmark compact /></Link>
          <div className="flex items-center gap-2">
            <Link href="/" className="hidden rounded-full px-4 py-2 text-sm text-ash hover:text-bone sm:inline-flex">View website</Link>
            <form action={logout}>
              <button className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-ash hover:text-bone"><LogOut className="size-4" aria-hidden /> Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <main className="container-x py-8 sm:py-10">
        <Suspense fallback={<p className="text-ash">Loading enquiries…</p>}>
          <Dashboard searchParams={props.searchParams} />
        </Suspense>
      </main>
    </>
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
      {sp.deleted && <p role="status" className="mb-6 rounded-xl border border-line bg-panel px-4 py-3 text-sm text-ash">Enquiry deleted.</p>}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="h-display text-4xl sm:text-5xl">Enquiries</h1>
          <p className="mt-1 text-ash">Test rides, service bookings and questions from the website.</p>
        </div>
        <a href={exportHref} className="btn-ghost !py-2.5 text-sm"><Download className="size-4" aria-hidden /> Download for Excel</a>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["New, not contacted", s.new, s.new > 0],
          ["Received today", s.today, false],
          ["Last 7 days", s.week, false],
          ["All time", s.total, false],
        ].map(([label, n, hot]) => (
          <div key={String(label)} className={`card p-5 ${hot ? "border-brass/50" : ""}`}>
            <dt className="text-sm text-ash">{label}</dt>
            <dd className={`mt-1 font-display text-4xl font-semibold ${hot ? "text-brass" : ""}`}>{String(n)}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
          {[["new", "New"], ["contacted", "Contacted"], ["closed", "Closed"], ["all", "All"]].map(([v, l]) => (
            <Link key={v} href={qs({ status: v })} aria-current={status === v ? "page" : undefined}
              className="rounded-full border border-line px-4 py-2 text-sm text-ash hover:text-bone aria-[current=page]:border-bone aria-[current=page]:bg-bone aria-[current=page]:text-ink">
              {l}
            </Link>
          ))}
        </nav>
        <form action="/admin" className="flex flex-col gap-2 sm:flex-row">
          <input type="hidden" name="status" value={status} />
          <select name="kind" defaultValue={f.kind ?? ""} className="field !py-2.5 sm:w-48" aria-label="Type">
            <option value="">All types</option>
            {Object.entries(kinds).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-smoke" aria-hidden />
            <input name="q" defaultValue={f.q} placeholder="Name, phone, model, reg no." className="field !py-2.5 pl-10 sm:w-72" aria-label="Search" />
          </div>
          <button className="btn-primary !py-2.5 text-sm">Apply</button>
        </form>
      </div>

      {rows.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
          <Inbox className="size-10 text-smoke" aria-hidden />
          <p className="mt-4 font-semibold">No enquiries here</p>
          <p className="mt-1 text-sm text-ash">{status === "new" ? "You're all caught up." : "Try a different filter."}</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="card grid gap-4 p-5 lg:grid-cols-[1.2fr_1fr_1fr_auto] lg:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-panel-2 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-brass">{kinds[r.kind as Kind] ?? r.kind}</span>
                  <StatusBadge status={r.status} />
                  <span className="text-xs text-smoke">#{r.id} · {when(r.created_at)}</span>
                </div>
                <Link href={`/admin/enquiries/${r.id}`} className="mt-2 block truncate text-lg font-semibold hover:text-brass">{r.name}</Link>
                <a href={`tel:+91${r.phone}`} className="text-sm text-ash hover:text-bone">+91 {r.phone.replace(/(\d{5})(\d{5})/, "$1 $2")}</a>
              </div>
              <div className="text-sm text-ash">
                {r.model && <p><span className="text-smoke">Bike:</span> <span className="text-bone">{r.model}</span></p>}
                {r.reg_number && <p><span className="text-smoke">Reg:</span> {r.reg_number}</p>}
                {r.service_type && <p><span className="text-smoke">Service:</span> {r.service_type}</p>}
              </div>
              <div className="text-sm text-ash">
                {r.preferred_date && <p><span className="text-smoke">Wants:</span> <span className="text-bone">{day(r.preferred_date)}</span>{r.preferred_time ? `, ${r.preferred_time}` : ""}</p>}
                {r.message && <p className="line-clamp-2">“{r.message}”</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                <a href={`https://wa.me/91${r.phone}`} target="_blank" rel="noopener" className="btn-wa !px-4 !py-2 text-sm">WhatsApp</a>
                <StatusButtons id={r.id} status={r.status} />
                <Link href={`/admin/enquiries/${r.id}`} className="btn-ghost !px-4 !py-2 text-sm">Open</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
      {rows.length === 200 && <p className="mt-4 text-sm text-smoke">Showing the latest 200. Use search or filters, or download for Excel, to see more.</p>}
    </>
  );
}
