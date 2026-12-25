import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { cancelRequest, removeGarageBike, resendVerification, signOut, toggleSaved } from "@/app/actions/account";
import { DeleteForm, DetailsForm, GarageForm } from "@/components/account-forms";
import { BikeImage } from "@/components/bike-image";
import { PageHero } from "@/components/ui";
import { garageOf, requestsOf, requireCustomer, savedSlugs } from "@/lib/account";
import { getBikes } from "@/lib/catalogue";
import { customerEmailReady } from "@/lib/email";
import { kinds, type Kind } from "@/lib/enquiry";
import { day } from "@/lib/dates";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

const words = {
  new: ["Received", "We will call you to confirm."],
  contacted: ["In progress", "We have been in touch about this."],
  confirmed: ["Confirmed", ""],
  closed: ["Complete", ""],
  cancelled: ["Cancelled", ""],
} as const;

export default function AccountPage(props: PageProps<"/account">) {
  return <Suspense fallback={<PageHero title="Your account" />}><Account searchParams={props.searchParams} /></Suspense>;
}

async function Account({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const c = await requireCustomer();
  const [sp, requests, saved, garage, bikes] = await Promise.all([searchParams, requestsOf(c.id), savedSlugs(c.id), garageOf(c.id), getBikes()]);
  const savedBikes = saved.map((s) => bikes.find((b) => b.slug === s)).filter((b) => b !== undefined);
  const note = sp.verified ? "Your email is confirmed." : sp.reset ? "Your new password is saved." : sp.sent ? "If your email still needs confirming, a new link is on its way." : null;

  return (
    <>
      <PageHero title={`Hello, ${c.name.split(" ")[0]}`}>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/test-ride" className="btn-primary">Book a test ride</Link>
          <Link href="/book-service" className="btn-ghost">Book a service</Link>
          <form action={signOut}><button className="link min-h-12 cursor-pointer px-2">Sign out</button></form>
        </div>
      </PageHero>

      <div className="container-x py-12">
        {note && <p role="status" className="mb-8 border-l-4 border-ok bg-ok/8 px-4 py-3 font-semibold text-ok">{note}</p>}
        {!c.verified && customerEmailReady() && (
          <form action={resendVerification} className="mb-8 border-l-4 border-cap-deep bg-cap/20 px-4 py-3">
            Confirm {c.email} to see earlier requests here too. <button className="link cursor-pointer">Send the link again</button>
          </form>
        )}

        <div className="grid gap-14 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
          <div className="space-y-14">
            <section aria-labelledby="req">
              <h2 id="req" className="h-display text-4xl sm:text-5xl">Bookings and requests</h2>
              {requests.length === 0 ? (
                <p className="mt-4 border-t-2 border-ink pt-4 text-lg">Nothing yet. When you book a test ride or a service while signed in, you can follow it here.</p>
              ) : (
                <ul className="mt-5 border-t-2 border-ink">
                  {requests.map((r) => {
                    const [label, line] = words[r.status];
                    return (
                      <li key={r.id} className="grid gap-x-8 gap-y-2 border-b border-line py-5 sm:grid-cols-[1fr_auto]">
                        <div>
                          <h3 className="h-small text-2xl">{kinds[r.kind as Kind] ?? r.kind}{r.model ? `, ${r.model}` : ""}</h3>
                          <p className="text-muted">Reference #{r.id}, sent {day(r.created_at)}{r.reg_number ? `, ${r.reg_number}` : ""}</p>
                          {r.status === "confirmed" && r.confirmed_date ? <p className="mt-1.5 text-lg font-bold">{day(r.confirmed_date)} at {r.confirmed_time}</p>
                            : r.preferred_date && r.status !== "closed" && r.status !== "cancelled" ? <p className="mt-1.5">You asked for {day(r.preferred_date)}{r.preferred_time ? `, ${r.preferred_time.toLowerCase()}` : ""}</p> : null}
                          {r.reply && <p className="mt-1.5 border-l-4 border-cap pl-3">{r.reply}</p>}
                        </div>
                        <div className="sm:text-right">
                          <p><strong className={`inline-block px-2 py-0.5 ${r.status === "confirmed" ? "bg-ok text-white" : r.status === "new" || r.status === "contacted" ? "bg-cap" : "bg-mist"}`}>{label}</strong></p>
                          {line && <p className="mt-1 text-sm text-muted">{line}</p>}
                          {(r.status === "new" || r.status === "contacted" || r.status === "confirmed") && (
                            <form action={cancelRequest}><input type="hidden" name="id" value={r.id} /><button className="link min-h-11 cursor-pointer text-sm" aria-label={`Cancel request ${r.id}`}>Cancel</button></form>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section aria-labelledby="sav">
              <h2 id="sav" className="h-display text-4xl sm:text-5xl">Saved motorcycles</h2>
              {savedBikes.length === 0 ? (
                <p className="mt-4 border-t-2 border-ink pt-4 text-lg">Open any <Link href="/motorcycles" className="link">motorcycle</Link> and choose &ldquo;Save this motorcycle&rdquo; to keep it here.</p>
              ) : (
                <>
                  <ul className="mt-5 grid gap-6 border-t-2 border-ink pt-6 sm:grid-cols-3">
                    {savedBikes.map((b) => (
                      <li key={b.slug}>
                        <Link href={`/motorcycles/${b.slug}`} className="group block"><BikeImage bike={b} sizes="260px" /><span className="h-small mt-3 block text-xl group-hover:underline">{b.name}</span></Link>
                        <form action={toggleSaved}><input type="hidden" name="slug" value={b.slug} /><button className="link min-h-11 cursor-pointer text-sm" aria-label={`Remove ${b.name}`}>Remove</button></form>
                      </li>
                    ))}
                  </ul>
                  {savedBikes.length > 1 && <Link className="btn-ghost mt-5" href={`/motorcycles/compare?bikes=${savedBikes.slice(0, 3).map((b) => b.slug).join(",")}`}>Compare these</Link>}
                </>
              )}
            </section>
          </div>

          <div className="space-y-12">
            <section aria-labelledby="gar">
              <h2 id="gar" className="h-small text-3xl">Your motorcycles</h2>
              <p className="mt-1 text-muted">Add the bikes you own and the service form fills itself in.</p>
              {garage.length > 0 && (
                <ul className="mt-4 border-t-2 border-ink">
                  {garage.map((g) => (
                    <li key={g.id} className="flex items-center justify-between gap-4 border-b border-line py-2">
                      <span><strong>{g.model}</strong><br />{g.reg_number}</span>
                      <form action={removeGarageBike}><input type="hidden" name="id" value={g.id} /><button className="link min-h-11 cursor-pointer text-sm" aria-label={`Remove ${g.reg_number}`}>Remove</button></form>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-5"><GarageForm /></div>
            </section>
            <section aria-labelledby="det">
              <h2 id="det" className="h-small text-3xl">Your details</h2>
              <p className="mb-4 mt-1 break-words text-muted">Signed in as {c.email}</p>
              <DetailsForm name={c.name} phone={c.phone} />
            </section>
            <details><summary className="cursor-pointer font-bold text-earth">Delete my account</summary><DeleteForm /></details>
          </div>
        </div>
      </div>
    </>
  );
}
