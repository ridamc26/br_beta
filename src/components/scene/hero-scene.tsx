"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { RoadScene } from "./road-scene";

// Royal Enfield's 360-degree photos of the Classic 350, one folder a colour.
const PHOTOS = "https://www.royalenfield.com/content/dam/royal-enfield/motorcycles/new-classic-350/revamp/colors";
const colours = [
  { name: "Redditch Red", folder: "redditch-red", hex: "#a3161b" },
  { name: "Madras Red", folder: "madras-red", hex: "#6b1a20" },
  { name: "Emerald", folder: "emerald", hex: "#12483a" },
  { name: "Gorkha Green", folder: "gorkha-edition", hex: "#3f4a35" },
  { name: "Medallion Bronze", folder: "medallion-bronze", hex: "#6d4a2c" },
  { name: "Commando Sand", folder: "cammando-sand", hex: "#b09b74" },
  { name: "Signature White", folder: "signature-white", hex: "#e9e6dc" },
  { name: "Gun Grey", folder: "gun-grey", hex: "#55585a" },
  { name: "Stealth Black", folder: "stealth-black", hex: "#1b1c1e" },
];
const photo = (colour: number, frame: number, sharp: boolean) => {
  const f = colours[colour].folder;
  return `/_next/image?url=${encodeURIComponent(`${PHOTOS}/${f}/${f}${frame + 1}.png`)}&w=${sharp ? 1280 : 640}&q=75`;
};
const REST = 30;

/** Turning needs every angle, about 2 MB. Only fetch them unasked on a good connection. */
const roomy = () => {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string; downlink?: number } }).connection;
  return !c || (!c.saveData && (c.effectiveType ?? "4g") === "4g" && (c.downlink ?? 10) >= 2);
};

/**
 * The opening scene and the colour strip under it. A still picture of the same
 * view is there from the start; the 3D version replaces it once it has loaded.
 */
export function HeroScene({ children, price }: { children: ReactNode; price: string | null }) {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<RoadScene | null>(null);
  const [ready, setReady] = useState(false);
  const [colour, setColour] = useState(0);
  const [waiting, setWaiting] = useState(false);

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
        const s = await createRoadScene(canvas.current, { photo, assets: "/scene", frame: REST, colour: 0, onGlare: (g) => box.style.setProperty("--glare", Math.min(1, g * 1.6).toFixed(2)) });
        if (gone) return s.dispose();
        scene.current = s;
        const fit = () => box.clientWidth && s.resize(box.clientWidth, box.clientHeight);
        fit();
        const ro = new ResizeObserver(fit);
        ro.observe(box);
        const io = new IntersectionObserver(([e]) => s.setVisible(e.isIntersecting));
        io.observe(box);
        cleanup = () => { ro.disconnect(); io.disconnect(); s.dispose(); scene.current = null; };
        setReady(true);
        // Show it from every side once, unless motion or data should be spared.
        if (roomy() && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          await s.loadAll(0);
          if (!gone) s.showcase(9000);
        }
      } catch (e) {
        console.warn("3D is not available, showing the still picture", e);
      }
    })();
    return () => { gone = true; cleanup(); };
  }, []);

  const latest = useRef(0);
  const drag = useRef<number | null>(null);
  const turn = (by: number) => { scene.current?.turn(by); void scene.current?.loadAll(colour); };
  const letGo = () => { drag.current = null; scene.current?.settle(); };
  const pick = async (i: number) => {
    setColour(i);
    latest.current = i;
    setWaiting(true);
    await scene.current?.setColour(i);
    if (latest.current === i) setWaiting(false);
  };

  return (
    <section className="on-dark -mt-[4.5rem]">
      <div ref={holder} className="relative h-[calc(100svh-13.5rem)] max-h-[46rem] min-h-[34rem] overflow-hidden bg-dusk lg:h-[calc(100svh-5.5rem)] lg:max-h-[60rem] lg:min-h-[40rem]">
        <picture>
          <source media="(max-width: 640px)" srcSet="/scene/classic-350-phone.webp" />
          <img src="/scene/classic-350.webp" alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover object-[60%_85%] sm:object-[70%_60%]" />
        </picture>
        <canvas
          ref={canvas}
          role="img"
          aria-label={`Royal Enfield Classic 350 in ${colours[colour].name} on a misty morning road, beside the NH 60 milestone that reads Suri, 0 km. Drag, or use the left and right arrow keys, to turn it.`}
          tabIndex={ready ? 0 : -1}
          className={`absolute inset-0 size-full touch-pan-y cursor-grab transition-opacity duration-300 -outline-offset-4 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`}
          onPointerDown={(e) => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => {
            if (drag.current === null) return;
            turn((drag.current - e.clientX) * 0.045);
            drag.current = e.clientX;
          }}
          onPointerUp={letGo}
          onPointerCancel={letGo}
          onKeyDown={(e) => {
            const d = e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0;
            if (d) { e.preventDefault(); turn(d); }
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] bg-[linear-gradient(rgb(24_40_58/0.5),transparent_9rem),radial-gradient(60rem_30rem_at_0_30%,rgb(24_40_58/0.5),transparent_75%)]" aria-hidden />
        {/* deepens behind the headline while the view turns into the sun */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70rem_36rem_at_5%_12%,rgb(24_40_58/0.78),transparent_80%)] opacity-[var(--glare,0)]" aria-hidden />
        <div className="container-x pointer-events-none relative pt-[6.5rem] text-white lg:pt-[clamp(7rem,15vh,9.5rem)]">{children}</div>
      </div>

      <div className="bg-enamel text-white">
        <div className="container-x flex flex-col gap-x-10 gap-y-3 py-4 lg:min-h-[5.5rem] lg:flex-row lg:items-center lg:justify-between">
          <p aria-live="polite"><strong>Classic 350 in {colours[colour].name}</strong>{price && <>, from {price}</>}.{ready && <span className="block text-white/85 sm:inline"> {waiting ? "Loading this colour…" : "Drag the motorcycle to turn it."}</span>}</p>
          {ready && (
            <fieldset className="max-sm:-mx-1.5 max-sm:grid max-sm:grid-cols-9 sm:-ml-2 sm:flex">
              <legend className="sr-only">Colour</legend>
              {colours.map((c, i) => (
                <button key={c.name} type="button" title={c.name} aria-label={c.name} aria-pressed={colour === i} onClick={() => void pick(i)} className="group grid h-11 place-items-center sm:w-11">
                  <span className="block size-7 rounded-full border border-white/60 outline-offset-[3px] group-aria-pressed:outline-[3px] group-aria-pressed:outline-white" style={{ background: c.hex }} />
                </button>
              ))}
            </fieldset>
          )}
        </div>
      </div>
    </section>
  );
}
