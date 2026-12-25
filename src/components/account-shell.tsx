import type { ReactNode } from "react";

/** Narrow page for signing in: a maroon panel with the pinstripe, then the form. */
export function AccountShell({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="dawn px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-[34rem] bg-paper shadow-[0_18px_50px_-24px_rgba(34,48,61,0.55)]">
        <div className="on-dark bg-enamel text-white">
          <div className="px-5 pb-6 pt-8 sm:px-10">
            <h1 className="h-display text-4xl">{title}</h1>
            {intro && <p className="mt-2 max-w-[42ch]">{intro}</p>}
          </div>
          <div className="pb-[5px]"><div className="pinstripe" aria-hidden /></div>
        </div>
        <div className="px-5 py-8 sm:px-10">{children}</div>
      </div>
    </section>
  );
}
