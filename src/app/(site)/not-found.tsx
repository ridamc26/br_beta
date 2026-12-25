import Link from "next/link";
import { Milestone } from "@/components/milestone";

export default function NotFound() {
  return (
    <section className="on-dark bg-enamel text-white">
      <div className="container-x grid items-center gap-12 py-16 sm:py-24 md:grid-cols-[1.4fr_1fr]">
        <div>
          <h1 className="h-display text-[clamp(2.6rem,6.5vw,5rem)]">This road ends here</h1>
          <p className="mt-4 max-w-lg text-xl">The page does not exist or has moved.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/" className="btn-primary">Go to the home page</Link>
            <Link href="/motorcycles" className="btn-ghost">See the motorcycles</Link>
          </div>
        </div>
        <Milestone cap={<span className="text-3xl">NH 60</span>} className="mx-auto w-52"><span className="block text-6xl font-extrabold">404</span></Milestone>
      </div>
    </section>
  );
}
