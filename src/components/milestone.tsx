import type { ReactNode } from "react";

/** An Indian highway milestone: yellow cap, white stone, black lettering. */
export function Milestone({ cap, children, className = "" }: { cap: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`stone overflow-hidden border-2 border-ink bg-paper text-center font-stone text-ink ${className}`}>
      <div className="flex aspect-[2/1] items-end justify-center bg-cap pb-[7%] font-stone font-extrabold leading-none">{cap}</div>
      <div className="px-2 pb-[12%] pt-[9%]">{children}</div>
    </div>
  );
}
