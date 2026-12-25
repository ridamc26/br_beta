import type { Metadata } from "next";
import { Suspense } from "react";
import { addOffer, changeOffer } from "@/app/actions/admin";
import { day, listOffers } from "@/lib/admin-data";
import { requireStaff } from "@/lib/auth";
import { StaffShell } from "../shell";

export const metadata: Metadata = { title: "Offers" };

export default function Page(props: PageProps<"/admin/offers">) {
  return <StaffShell current="/admin/offers"><Suspense fallback={<p className="text-muted">Loading offers</p>}><Offers searchParams={props.searchParams} /></Suspense></StaffShell>;
}

async function Offers({ searchParams }: { searchParams: PageProps<"/admin/offers">["searchParams"] }) {
  await requireStaff();
  const [sp, offers] = await Promise.all([searchParams, listOffers()]);
  return (
    <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <h1 className="h-display text-5xl">Offers</h1>
        <p className="mt-2 text-muted">Live offers appear on the home page. They disappear by themselves after the last day.</p>
        {offers.length === 0 ? <p className="mt-6 border-t-2 border-ink pt-4">No offers yet. Add the first one with the form.</p> : (
          <ul className="mt-6 border-t-2 border-ink">
            {offers.map((o) => (
              <li key={o.id} className="flex flex-wrap items-start justify-between gap-4 border-b border-line py-4">
                <div className="min-w-0 flex-1">
                  <p className="h-small text-2xl">{o.title}</p>
                  <p>{o.body}</p>
                  <p className="mt-1 text-sm font-bold text-muted">{o.over ? "Ended" : o.active ? "Live" : "Hidden"}{o.ends_on ? `, last day ${day(o.ends_on)}` : ""}</p>
                </div>
                <form action={changeOffer} className="flex gap-2">
                  <input type="hidden" name="id" value={o.id} />
                  <button name="do" value="toggle" className="btn-ghost btn-small">{o.active ? "Hide" : "Show"}</button>
                  <button name="do" value="delete" className="btn btn-small border-2 border-earth text-earth hover:bg-earth hover:text-white">Delete</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>
      <form action={addOffer} className="space-y-4 lg:border-l lg:border-line lg:pl-12">
        <h2 className="h-small text-3xl">Add an offer</h2>
        {sp.saved && <p role="status" className="font-bold text-ok">Offer added to the home page.</p>}
        {sp.bad && <p role="alert" className="font-bold text-earth">Enter a title and a description of at least 3 letters.</p>}
        <label className="block"><span className="field-label">Title</span><input name="title" required minLength={3} maxLength={80} className="field" /></label>
        <label className="block"><span className="field-label">Description</span><textarea name="body" required minLength={3} maxLength={300} rows={4} className="field" /></label>
        <label className="block"><span className="field-label">Last day <span className="font-normal text-muted">(optional)</span></span><input name="ends_on" type="date" className="field" /></label>
        <button className="btn-primary">Add offer</button>
      </form>
    </div>
  );
}
