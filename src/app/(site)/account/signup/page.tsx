import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignUpForm } from "@/components/account-forms";
import { AccountShell } from "@/components/account-shell";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

async function Body({ searchParams }: { searchParams: PageProps<"/account/signup">["searchParams"] }) {
  const { next } = await searchParams;
  return (
    <>
      <SignUpForm next={typeof next === "string" ? next : undefined} />
      <p className="mt-8 border-t border-line pt-6">Already have one? <Link className="link" href="/account/login">Sign in</Link></p>
    </>
  );
}

export default function Page(props: PageProps<"/account/signup">) {
  return (
    <AccountShell title="Create an account" intro="Follow your bookings, save motorcycles and skip retyping your details.">
      <Suspense><Body searchParams={props.searchParams} /></Suspense>
    </AccountShell>
  );
}
