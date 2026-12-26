const calm = matchMedia("(prefers-reduced-motion: reduce)");

/** Paints a wall. The new colour spreads from the thing that was pressed. */
export function paint(on: HTMLElement, wall: string, by?: Element) {
  const wet = [...on.querySelectorAll<HTMLElement>(":scope > .flood")];
  if (calm.matches || !by || !on.animate) {
    for (const f of wet) f.remove();
    on.style.setProperty("--wall", wall);
    return;
  }
  const box = on.getBoundingClientRect(), dot = by.getBoundingClientRect();
  const x = Math.max(0, Math.min(box.width, dot.left + dot.width / 2 - box.left)), y = Math.max(0, Math.min(box.height, dot.top + dot.height / 2 - box.top));
  const far = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
  const flood = document.createElement("i");
  flood.className = "flood wall";
  flood.style.setProperty("--wall", wall);
  // Paint that is still spreading stays, and the new paint runs over it.
  wet.length ? wet.at(-1)!.after(flood) : on.prepend(flood);
  flood
    .animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 620, easing: "cubic-bezier(0.35, 0, 0.2, 1)", fill: "forwards" })
    .finished.then(() => {
      if (!flood.isConnected) return;
      on.style.setProperty("--wall", wall);
      for (const f of wet) f.remove();
      flood.remove();
    })
    .catch(() => {});
}
