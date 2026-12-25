import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignInForm } from "@/components/account-forms";
import { AccountShell } from "@/components/account-shell";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

async function Body({ searchParams }: { searchParams: PageProps<"/account/login">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const note = sp.verified ? "Email confirmed. Sign in to carry on." : sp.deleted ? "Your account is deleted." : sp.bye ? "You are signed out." : null;
  return (
    <>
      {note && <p role="status" className="mb-6 border-l-4 border-ok bg-ok/8 px-4 py-3 font-semibold text-ok">{note}</p>}
      <SignInForm next={next} />
      <p className="mt-8 border-t border-line pt-6">New here? <Link className="link" href={`/account/signup${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Create an account</Link></p>
    </>
  );
}

export default function Page(props: PageProps<"/account/login">) {
  return (
    <AccountShell title="Sign in" intro="See your bookings and saved motorcycles.">
      <Suspense><Body searchParams={props.searchParams} /></Suspense>
    </AccountShell>
  );
}
