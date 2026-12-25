import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { logout } from "@/app/actions/admin";
import { Wordmark } from "@/components/header";
import { requireStaff } from "@/lib/auth";

const tabs = [["/admin", "Enquiries"], ["/admin/motorcycles", "Motorcycles"], ["/admin/offers", "Offers"], ["/admin/customers", "Customers"]] as const;

async function Guard({ children }: { children: ReactNode }) {
  await requireStaff();
  return children;
}

export function StaffShell({ current, children }: { current: string; children: ReactNode }) {
  return (
    <>
      <header className="on-dark bg-enamel text-white">
        <div className="container-x flex min-h-[4.5rem] flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2">
          <Link href="/admin" aria-label="Staff home"><Wordmark /></Link>
          <nav aria-label="Staff" className="order-last -mx-3 flex w-full overflow-x-auto lg:order-none lg:mx-0 lg:w-auto">
            {tabs.map(([href, label]) => (
              <Link key={href} href={href} aria-current={current === href ? "page" : undefined} className="min-h-11 content-center border-b-2 border-transparent px-3 font-semibold hover:border-white/50 aria-[current=page]:border-gold-light">{label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-5">
            <Link href="/" className="hidden font-bold underline underline-offset-4 sm:block">View website</Link>
            <form action={logout}><button className="min-h-11 cursor-pointer font-bold underline underline-offset-4">Sign out</button></form>
          </div>
        </div>
      </header>
      <main className="container-x py-8 sm:py-10">
        <Suspense fallback={<p className="text-muted">Loading</p>}><Guard>{children}</Guard></Suspense>
      </main>
    </>
  );
}
