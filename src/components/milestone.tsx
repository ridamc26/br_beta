/**
 * An Indian national-highway milestone (white stone, yellow cap) for NH 60.
 * The dealership sits on NH 60 in Suri, so the milestone is the site's
 * signature graphic. It is drawn in CSS, so no logo or licensed artwork is used.
 */
export function Milestone({
  top = "NH 60",
  place = "SURI",
  km = "0",
  className = "",
}: {
  top?: string;
  place?: string;
  km?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative select-none ${className}`}
      role="img"
      aria-label={`Highway milestone: ${top}, ${place} ${km} km`}
    >
      <div className="relative mx-auto w-full overflow-hidden rounded-t-[999px] bg-[#f4f1ea] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]">
        <div className="flex aspect-[5/3] items-end justify-center bg-milestone pb-[6%]">
          <span className="font-display text-[clamp(1.4rem,4.2vw,2.6rem)] font-bold tracking-wide text-ink">
            {top}
          </span>
        </div>
        <div className="px-[8%] pb-[12%] pt-[8%] text-center text-ink">
          <div className="font-display text-[clamp(1.6rem,5vw,3.2rem)] font-bold leading-none tracking-wide">
            {place}
          </div>
          <div className="mt-2 font-display text-[clamp(1.2rem,3.4vw,2.2rem)] font-semibold leading-none">
            {km} <span className="text-[0.6em] tracking-widest">KM</span>
          </div>
        </div>
      </div>
      <div className="mx-auto h-3 w-[112%] -translate-x-[5%] rounded-full bg-black/50 blur-md" />
    </div>
  );
}
