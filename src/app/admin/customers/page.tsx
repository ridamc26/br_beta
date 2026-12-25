import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { day, listCustomers } from "@/lib/admin-data";
import { requireStaff } from "@/lib/auth";
import { StaffShell } from "../shell";

export const metadata: Metadata = { title: "Customers" };

export default function Page(props: PageProps<"/admin/customers">) {
  return <StaffShell current="/admin/customers"><Suspense fallback={<p className="text-muted">Loading customers</p>}><Customers searchParams={props.searchParams} /></Suspense></StaffShell>;
}

async function Customers({ searchParams }: { searchParams: PageProps<"/admin/customers">["searchParams"] }) {
  await requireStaff();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const rows = await listCustomers(q);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="h-display text-5xl">Customers</h1><p className="mt-2 text-muted">People with an account on the website.</p></div>
        <form className="flex gap-2"><input name="q" defaultValue={q} aria-label="Search customers" placeholder="Name, email or mobile" className="field sm:w-72" /><button className="btn-primary">Search</button></form>
      </div>
      {rows.length === 0 ? <p className="mt-6 border-t-2 border-ink pt-4">{q ? "Nobody matches that search." : "No accounts yet."}</p> : (
        <ul className="mt-6 border-t-2 border-ink">
          {rows.map((c) => (
            <li key={c.id} className="grid gap-x-8 gap-y-1 border-b border-line py-4 lg:grid-cols-[1.2fr_1.5fr_1.4fr_auto] lg:items-center">
              <div><p className="text-lg font-bold">{c.name}</p><p className="text-sm text-muted">Joined {day(c.created_at)}</p></div>
              <div className="min-w-0 break-words"><a className="link" href={`tel:+91${c.phone}`}>+91 {c.phone}</a><br />{c.email}{c.verified ? "" : " (not confirmed)"}</div>
              <p className="text-muted">{c.bikes ?? "No motorcycles added"}</p>
              <Link className="link" href={`/admin?status=all&q=${c.phone}`}>{c.requests} {c.requests === 1 ? "request" : "requests"}</Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
