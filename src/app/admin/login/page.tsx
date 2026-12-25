import type { Metadata } from "next";
import { AccountShell } from "@/components/account-shell";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Staff login" };

export default function LoginPage() {
  return (
    <div className="min-h-dvh bg-mist">
      <AccountShell title="Staff sign in" intro="Enquiries, prices, offers and customers.">
        <LoginForm />
        <p className="mt-6"><Link href="/" className="link">Back to the website</Link></p>
      </AccountShell>
    </div>
  );
}
