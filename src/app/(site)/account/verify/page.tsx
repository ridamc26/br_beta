import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { verifyEmail } from "@/app/actions/account";
import { AccountShell } from "@/components/account-shell";

export const metadata: Metadata = { title: "Confirm your email", robots: { index: false } };

// A button, not an automatic visit: mail scanners open links and would use up the token.
async function Body({ searchParams }: { searchParams: PageProps<"/account/verify">["searchParams"] }) {
  const { token } = await searchParams;
  if (typeof token !== "string") return <p>This link has expired or was already used. <Link className="link" href="/account">Go to your account</Link> to send another.</p>;
  return (
    <form action={verifyEmail} className="text-center">
      <input type="hidden" name="token" value={token} />
      <button className="btn-primary">Confirm my email</button>
    </form>
  );
}

export default function Page(props: PageProps<"/account/verify">) {
  return (
    <AccountShell title="Confirm your email">
      <Suspense><Body searchParams={props.searchParams} /></Suspense>
    </AccountShell>
  );
}
