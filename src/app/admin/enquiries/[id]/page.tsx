import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone } from "lucide-react";
import { deleteEnquiry, saveNote, setStatus } from "@/app/actions/admin";
import { requireStaff } from "@/lib/auth";
import { day, getEnquiry, when } from "@/lib/admin-data";
import { kinds, type Kind } from "@/lib/enquiry";
import { StaffShell } from "../../shell";
import { StatusBadge, statusLabels } from "../../status";
import { ConfirmForm } from "./confirm-form";

export default function EnquiryPage(props: PageProps<"/admin/enquiries/[id]">) {
  return (
    <StaffShell current="/admin">
      <Link href="/admin" className="link">All enquiries</Link>
      <Suspense fallback={<p className="mt-8 text-muted">Loading</p>}><Detail params={props.params} /></Suspense>
    </StaffShell>
  );
}

async function Detail({ params }: { params: PageProps<"/admin/enquiries/[id]">["params"] }) {
  await requireStaff();
  const n = Number((await params).id);
  if (!Number.isInteger(n) || n <= 0) notFound();
  const r = await getEnquiry(n);
  if (!r) notFound();

  const kind = kinds[r.kind as Kind] ?? r.kind;
  const rows: [string, string | null | undefined][] = [
    ["Mobile", `+91 ${r.phone}`],
    ["Email", r.email],
    ["Motorcycle", r.model],
    ["Registration", r.reg_number],
    ["Service type", r.service_type],
    ["Asked for", r.preferred_date ? `${day(r.preferred_date)}${r.preferred_time ? `, ${r.preferred_time}` : ""}` : r.preferred_time],
    ["Booked for", r.confirmed_date ? `${day(r.confirmed_date)}, ${r.confirmed_time}` : null],
    ["Message sent back", r.reply],
    ["Received", when(r.created_at)],
    ["Consent given", when(r.consent_at)],
    ["Account", r.customer_id ? "Sent while signed in" : null],
  ];
  const waText = r.status === "confirmed" && r.confirmed_date
    ? `Hi ${r.name.split(" ")[0]}, your ${kind.toLowerCase()} at Birbhum Riders is confirmed for ${day(r.confirmed_date)} at ${r.confirmed_time}. Reference #${r.id}.`
    : `Hi ${r.name.split(" ")[0]}, this is Birbhum Riders (Royal Enfield, Suri) about your ${kind.toLowerCase()} request #${r.id}.`;
  const booking = r.kind === "test_ride" || r.kind === "service";
  // Suggest the date the customer asked for, unless it has passed.
  const wanted = r.preferred_date instanceof Date ? r.preferred_date.toISOString().slice(0, 10) : (r.preferred_date ?? "");

  return (
    <div className="mt-5">
      <p className="flex flex-wrap items-center gap-3"><StatusBadge status={r.status} /><strong>{kind}</strong><span className="text-muted">#{r.id}</span></p>
      <h1 className="h-display mt-2 text-5xl">{r.name}</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        <a href={`tel:+91${r.phone}`} className="btn-primary"><Phone className="size-4" aria-hidden /> Call</a>
        <a href={`https://wa.me/91${r.phone}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener" className="btn-wa">WhatsApp</a>
        {r.email && <a href={`mailto:${r.email}`} className="btn-ghost">Email</a>}
      </div>

      <div className="mt-8 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <dl className="border-t-2 border-ink">
            {rows.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[9.5rem_1fr] gap-4 border-b border-line py-3"><dt className="text-muted">{k}</dt><dd className="min-w-0 break-words font-bold">{v}</dd></div>
            ))}
          </dl>
          {r.message && <div className="mt-6 bg-mist p-5"><h2 className="font-bold">Message</h2><p className="mt-1 whitespace-pre-wrap break-words">{r.message}</p></div>}
          <form action={saveNote} className="mt-8">
            <input type="hidden" name="id" value={r.id} />
            <label htmlFor="note" className="field-label">Staff notes <span className="font-normal text-muted">(customers never see these)</span></label>
            <textarea id="note" name="note" rows={4} maxLength={2000} defaultValue={r.staff_note ?? ""} className="field" placeholder="e.g. Called 8 December, prefers Saturday" />
            <button className="btn-ghost btn-small mt-3">Save note</button>
          </form>
        </div>

        <div className="space-y-10">
          {booking && (
            <section className="border-2 border-ink p-5">
              <h2 className="h-small mb-4 text-2xl">{r.status === "confirmed" ? "Change the booking" : "Confirm the booking"}</h2>
              <ConfirmForm id={String(r.id)} date={wanted} hasEmail={Boolean(r.email)} confirmed={r.status === "confirmed"} />
            </section>
          )}
          <form action={setStatus}>
            <input type="hidden" name="id" value={r.id} />
            <h2 className="h-small text-2xl">Status</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {(["new", "contacted", "closed", "cancelled"] as const).map((s) => (
                <button key={s} name="status" value={s} aria-pressed={r.status === s} className="min-h-11 cursor-pointer rounded-[var(--radius-sign)] border-2 border-ink px-3.5 font-bold hover:bg-mist aria-pressed:bg-ink aria-pressed:text-white">{statusLabels[s]}</button>
              ))}
            </div>
            <label className="mt-3 flex items-center gap-2"><input type="checkbox" name="notify" value="yes" className="size-5 accent-ink" /> Email the customer when I close or cancel this</label>
          </form>
          <details>
            <summary className="cursor-pointer font-bold text-earth">Delete this enquiry</summary>
            <form action={deleteEnquiry} className="mt-3">
              <input type="hidden" name="id" value={r.id} />
              <p>Use this when a customer asks for their details to be removed. It can&rsquo;t be undone. Type <strong>DELETE</strong> to confirm.</p>
              <input name="confirm" className="field mt-3" autoComplete="off" aria-label="Type DELETE to confirm" />
              <button className="btn btn-small mt-3 border-2 border-earth text-earth hover:bg-earth hover:text-white">Delete permanently</button>
            </form>
          </details>
        </div>
      </div>
    </div>
  );
}
