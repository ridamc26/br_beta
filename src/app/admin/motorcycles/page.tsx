import type { Metadata } from "next";
import { Suspense } from "react";
import { saveBike } from "@/app/actions/admin";
import { BikeImage } from "@/components/bike-image";
import { requireStaff } from "@/lib/auth";
import { allBikes } from "@/lib/catalogue";
import { rupees } from "@/lib/format";
import { official } from "@/lib/official";
import { StaffShell } from "../shell";

export const metadata: Metadata = { title: "Motorcycles" };

export default function Page(props: PageProps<"/admin/motorcycles">) {
  return <StaffShell current="/admin/motorcycles"><Suspense fallback={<p className="text-muted">Loading motorcycles</p>}><List searchParams={props.searchParams} /></Suspense></StaffShell>;
}

async function List({ searchParams }: { searchParams: PageProps<"/admin/motorcycles">["searchParams"] }) {
  await requireStaff();
  const [sp, bikes] = await Promise.all([searchParams, allBikes()]);
  return (
    <>
      <h1 className="h-display text-5xl">Motorcycles</h1>
      <p className="mt-2 max-w-[70ch] text-muted">Changes reach the website within a few seconds. Refresh the page to see them. Leave the price empty to use Royal Enfield&rsquo;s published starting price.</p>
      <ul className="mt-6 border-t-2 border-ink">
        {bikes.map((b) => {
          const base = official(b.slug).price;
          return (
            <li key={b.slug} id={b.slug} className="border-b border-line py-4">
              <form action={saveBike} className="grid gap-x-6 gap-y-3 sm:grid-cols-[8rem_1fr] lg:grid-cols-[8rem_1.1fr_1fr_1.5fr_auto_auto] lg:items-end">
                <input type="hidden" name="slug" value={b.slug} />
                <BikeImage bike={b} sizes="160px" className={`w-32 ${b.hidden ? "opacity-40" : ""}`} />
                <div className="self-center">
                  <p className="h-small text-2xl">{b.name}</p>
                  <p className="text-sm text-muted">{base ? `Published from ${rupees(base)}` : "No published price"}</p>
                  {sp.saved === b.slug && <p role="status" className="font-bold text-ok">Saved</p>}
                  {sp.bad === b.slug && <p role="alert" className="font-bold text-earth">Enter a price between ₹10,000 and ₹50,00,000</p>}
                </div>
                <label className="block"><span className="field-label">Our starting price (₹)</span><input name="price" inputMode="numeric" defaultValue={b.staffPrice ? b.price! : ""} placeholder={base ? String(base) : "Ask for price"} className="field" /></label>
                <label className="block"><span className="field-label">Short note</span><input name="note" maxLength={120} defaultValue={b.note ?? ""} placeholder="e.g. Two in stock, ready to ride home" className="field" /></label>
                <label className="flex min-h-12 items-center gap-2 font-bold"><input type="checkbox" name="visible" value="yes" defaultChecked={!b.hidden} className="size-5 accent-ink" /> Show</label>
                <button className="btn-ghost" aria-label={`Save ${b.name}`}>Save</button>
              </form>
            </li>
          );
        })}
      </ul>
    </>
  );
}
