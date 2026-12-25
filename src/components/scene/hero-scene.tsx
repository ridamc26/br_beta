"use client";

import { useEffect, useRef, useState } from "react";
import type { RoadScene } from "./road-scene";

const tanks = [
  { name: "Bottle green", hex: "#17492f" },
  { name: "Maroon", hex: "#6d1418" },
  { name: "Black", hex: "#141617" },
  { name: "Teal", hex: "#176a72" },
  { name: "Ivory", hex: "#ddd3b4" },
];

/** The 3D road. three.js loads only after the page itself is ready. */
export function HeroScene() {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<RoadScene | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "still">("loading");
  const [tank, setTank] = useState(0);

  useEffect(() => {
    const box = holder.current!;
    let gone = false;
    let cleanup = () => {};
    (async () => {
      try {
        const [{ createRoadScene }] = await Promise.all([
          import("./road-scene"),
          document.fonts.load('800 100px "Anek Latin Variable"', "Suri 0 km"),
          document.fonts.load('700 100px "Anek Bangla Variable"', "সিউড়ি"),
        ]);
        if (gone || !canvas.current) return;
        const s = createRoadScene(canvas.current, { colour: tanks[0].hex });
        scene.current = s;
        const fit = () => box.clientWidth && s.resize(box.clientWidth, box.clientHeight);
        fit();
        const ro = new ResizeObserver(fit);
        ro.observe(box);
        const io = new IntersectionObserver(([e]) => s.setVisible(e.isIntersecting));
        io.observe(box);
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) s.settle();
        else s.start();
        setState("ready");
        cleanup = () => { ro.disconnect(); io.disconnect(); s.dispose(); scene.current = null; };
      } catch (e) {
        console.warn("3D is not available, showing the still picture", e);
        if (!gone) setState("still");
      }
    })();
    return () => { gone = true; cleanup(); };
  }, []);

  const drag = useRef<{ x: number; y: number } | null>(null);
  const on = (hex: string, i: number) => { setTank(i); scene.current?.setColour(hex); };

  return (
    <div ref={holder} className="absolute inset-0">
      {state === "still" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/scene/suri-0-km.webp" alt="" className="absolute inset-0 size-full object-cover object-[70%_60%]" />
      )}
      <canvas
        ref={canvas}
        role="img"
        aria-label="A classic motorcycle parked beside the NH 60 milestone that reads Suri, 0 km. Drag, or use the arrow keys, to turn it."
        tabIndex={state === "ready" ? 0 : -1}
        className={`absolute inset-0 size-full touch-pan-y cursor-grab transition-opacity duration-500 active:cursor-grabbing ${state === "ready" ? "opacity-100" : "opacity-0"}`}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          scene.current?.turn((e.clientX - drag.current.x) * 0.0075, e.pointerType === "touch" ? 0 : (e.clientY - drag.current.y) * 0.004);
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        onKeyDown={(e) => {
          const d = { ArrowLeft: [-0.14, 0], ArrowRight: [0.14, 0], ArrowUp: [0, 0.06], ArrowDown: [0, -0.06] }[e.key];
          if (d) { e.preventDefault(); scene.current?.turn(d[0], d[1]); }
        }}
      />
      {state === "ready" && (
        <fieldset className="on-dark absolute bottom-4 left-5 flex items-center gap-1 sm:left-8 lg:bottom-7 lg:left-12 [@media(min-width:84rem)]:left-[max(3rem,calc((100vw-84rem)/2+3rem))]">
          <legend className="sr-only">Tank colour</legend>
          {tanks.map((t, i) => (
            <button key={t.name} type="button" title={t.name} aria-label={t.name} aria-pressed={tank === i} onClick={() => on(t.hex, i)} className="group grid size-11 place-items-center">
              <span className="block size-7 rounded-full border-2 border-white outline-offset-2 group-aria-pressed:outline-[3px] group-aria-pressed:outline-cap" style={{ background: t.hex }} />
            </button>
          ))}
          <span className="ml-2 hidden text-sm font-semibold text-white sm:block">Pick a tank colour, drag to turn</span>
        </fieldset>
      )}
    </div>
  );
}
