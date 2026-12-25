import type { ReactNode } from "react";

/** Narrow page shaped like the site's milestone: yellow cap, white stone. */
export function AccountShell({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="bg-mist px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-[34rem] overflow-hidden rounded-t-[7rem] rounded-b-[6px] border-2 border-ink bg-paper sm:rounded-t-[13rem]">
        <div className="bg-cap px-8 pb-7 pt-14 text-center sm:pt-20">
          <h1 className="h-display text-5xl">{title}</h1>
          {intro && <p className="mx-auto mt-3 max-w-[34ch] font-medium">{intro}</p>}
        </div>
        <div className="px-5 py-8 sm:px-10">{children}</div>
      </div>
    </section>
  );
}
