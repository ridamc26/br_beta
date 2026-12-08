import Link from "next/link";
import { Milestone } from "@/components/milestone";

export default function NotFound() {
  return (
    <section className="grain relative overflow-hidden bg-ink">
      <div className="container-x grid items-center gap-12 py-20 sm:py-28 md:grid-cols-[1fr_0.6fr]">
        <div>
          <p className="eyebrow">Error 404</p>
          <h1 className="h-display mt-4 text-[clamp(3rem,8vw,6rem)]">Wrong turn</h1>
          <p className="mt-5 max-w-lg text-lg text-ash">This page doesn&rsquo;t exist or has moved. Let&rsquo;s get you back on the road.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/" className="btn-primary">Back to home</Link>
            <Link href="/motorcycles" className="btn-ghost">See motorcycles</Link>
          </div>
        </div>
        <div className="mx-auto w-48 sm:w-60"><Milestone top="NH 60" place="404" km="?" /></div>
      </div>
    </section>
  );
}
