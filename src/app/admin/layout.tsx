import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Staff dashboard", template: "%s · Staff · Birbhum Riders" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-coal">{children}</div>;
}
