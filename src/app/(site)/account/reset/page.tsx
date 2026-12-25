import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ResetForm } from "@/components/account-forms";
import { AccountShell } from "@/components/account-shell";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

async function Body({ searchParams }: { searchParams: PageProps<"/account/reset">["searchParams"] }) {
  const { token } = await searchParams;
  if (typeof token !== "string") return <p>Open the link from your email, or <Link className="link" href="/account/forgot">ask for a new one</Link>.</p>;
  return <ResetForm token={token} />;
}

export default function Page(props: PageProps<"/account/reset">) {
  return (
    <AccountShell title="Choose a new password">
      <Suspense><Body searchParams={props.searchParams} /></Suspense>
    </AccountShell>
  );
}
