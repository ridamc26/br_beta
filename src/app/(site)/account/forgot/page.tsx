import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "@/components/account-forms";
import { AccountShell } from "@/components/account-shell";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

export default function Page() {
  return (
    <AccountShell title="Reset your password" intro="We will email you a link to choose a new one.">
      <ForgotForm />
      <p className="mt-8 border-t border-line pt-6"><Link className="link" href="/account/login">Back to sign in</Link></p>
    </AccountShell>
  );
}
