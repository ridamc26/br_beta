import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/header";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Staff login" };

export default function LoginPage() {
  return (
    <div className="grain flex min-h-dvh items-center justify-center bg-ink px-5">
      <div className="w-full max-w-sm">
        <Link href="/" className="inline-block"><Wordmark /></Link>
        <div className="card mt-8 p-7">
          <h1 className="font-display text-3xl font-semibold uppercase">Staff login</h1>
          <p className="mt-1 text-sm text-ash">View and manage website enquiries.</p>
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-sm text-smoke"><Link href="/" className="hover:text-bone">← Back to website</Link></p>
      </div>
    </div>
  );
}
