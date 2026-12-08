import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone } from "lucide-react";
import { deleteEnquiry, saveNote, setStatus } from "@/app/actions/admin";
import { requireStaff } from "@/lib/auth";
import { day, getEnquiry, when } from "@/lib/admin-data";
import { kinds, type Kind } from "@/lib/enquiry";
import { StatusBadge } from "../../status";

export default function EnquiryPage(props: PageProps<"/admin/enquiries/[id]">) {
  return (
    <main className="container-x max-w-4xl py-8 sm:py-10">
      <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-ash hover:text-bone"><ArrowLeft className="size-4" aria-hidden /> All enquiries</Link>
      <Suspense fallback={<p className="mt-8 text-ash">Loading…</p>}>
        <Detail params={props.params} />
      </Suspense>
    </main>
  );
}

async function Detail({ params }: { params: PageProps<"/admin/enquiries/[id]">["params"] }) {
  await requireStaff();
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) notFound();
  const r = await getEnquiry(n);
  if (!r) notFound();

  const rows: [string, string | null | undefined][] = [
    ["Mobile", `+91 ${r.phone}`],
    ["Email", r.email],
    ["Motorcycle", r.model],
    ["Registration", r.reg_number],
    ["Service type", r.service_type],
    ["Preferred date", r.preferred_date ? day(r.preferred_date) : null],
    ["Preferred time", r.preferred_time],
    ["Received", when(r.created_at)],
    ["Consent given", when(r.consent_at)],
  ];
  const waText = `Hi ${r.name.split(" ")[0]}, this is Birbhum Riders (Royal Enfield, Suri) about your ${(kinds[r.kind as Kind] ?? "enquiry").toLowerCase()} request #${r.id}.`;

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-panel-2 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-brass">{kinds[r.kind as Kind] ?? r.kind}</span>
        <StatusBadge status={r.status} />
        <span className="text-xs text-smoke">#{r.id}</span>
      </div>
      <h1 className="h-display mt-3 text-5xl">{r.name}</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        <a href={`tel:+91${r.phone}`} className="btn-primary"><Phone className="size-4" aria-hidden /> Call</a>
        <a href={`https://wa.me/91${r.phone}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener" className="btn-wa">WhatsApp</a>
        {r.email && <a href={`mailto:${r.email}`} className="btn-ghost">Email</a>}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
        <div className="card p-6">
          <dl className="divide-y divide-line">
            {rows.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[140px_1fr] gap-4 py-3 text-sm">
                <dt className="text-smoke">{k}</dt>
                <dd className="text-bone">{v}</dd>
              </div>
            ))}
          </dl>
          {r.message && (
            <div className="mt-4 rounded-xl bg-ink/60 p-4">
              <p className="text-xs uppercase tracking-wider text-smoke">Message</p>
              <p className="mt-2 whitespace-pre-wrap text-bone">{r.message}</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="font-semibold">Status</h2>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {(["new", "contacted", "closed"] as const).map((s) => (
                <form key={s} action={setStatus}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value={s} />
                  <button aria-pressed={r.status === s} className="w-full rounded-full border border-line px-3 py-2 text-sm capitalize text-ash hover:text-bone aria-pressed:border-bone aria-pressed:bg-bone aria-pressed:text-ink">{s}</button>
                </form>
              ))}
            </div>
          </div>

          <form action={saveNote} className="card p-6">
            <input type="hidden" name="id" value={r.id} />
            <label htmlFor="note" className="font-semibold">Staff notes</label>
            <p className="text-sm text-ash">Only visible to staff.</p>
            <textarea id="note" name="note" rows={4} maxLength={2000} defaultValue={r.staff_note ?? ""} className="field mt-3" placeholder="e.g. Called 8 Dec, test ride booked Saturday 11 AM" />
            <button className="btn-ghost mt-3 !py-2 text-sm">Save note</button>
          </form>

          <details className="card p-6">
            <summary className="cursor-pointer text-sm font-semibold text-[#ff9b92]">Delete this enquiry</summary>
            <form action={deleteEnquiry} className="mt-4">
              <input type="hidden" name="id" value={r.id} />
              <p className="text-sm text-ash">Use this when a customer asks for their details to be removed. This can&rsquo;t be undone. Type <strong className="text-bone">DELETE</strong> to confirm.</p>
              <input name="confirm" className="field mt-3" autoComplete="off" aria-label="Type DELETE to confirm" />
              <button className="btn mt-3 border border-ember/60 !py-2 text-sm text-[#ff9b92] hover:bg-ember/10">Delete permanently</button>
            </form>
          </details>
        </div>
      </div>
    </div>
  );
}
