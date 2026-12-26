// On the home page the row of models and the arrows change the motorcycle on
// the turntable. Without this file the row simply leads to the pages.
import type { Bike } from "../lib/line-up";
import { lineUp } from "./line-up";
import { stages } from "./stage";

const stage = document.querySelector<HTMLElement>("[data-stage]")!;
const strip = document.querySelector<HTMLElement>("[data-strip]")!;
const step = stage.querySelector<HTMLElement>("[data-step]")!;
const more = stage.querySelector<HTMLAnchorElement>("[data-more]")!;

async function bring(find: (all: Bike[], now: number) => Bike | undefined, by: HTMLElement, otherwise?: string) {
  const here = stages.get(stage);
  try {
    const all = await lineUp();
    const next = find(all, all.findIndex((b) => b.slug === here!.bike.slug));
    here!.show(next!, undefined, by);
  } catch {
    if (otherwise) location.href = otherwise;
  }
}

strip.addEventListener("click", (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>("[data-model]");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (stage.getBoundingClientRect().top < -80) stage.scrollIntoView({ block: "start", behavior: "smooth" });
  bring((all) => all.find((b) => b.slug === a.dataset.model), a, a.href);
});
for (const b of step.querySelectorAll("button")) b.addEventListener("click", () => bring((all, now) => all[(now + Number(b.dataset.by) + all.length) % all.length], b));
step.hidden = false;

stage.addEventListener("bike", (e) => {
  const { slug, name } = (e as CustomEvent<Bike>).detail;
  more.href = `/motorcycles/${slug}`;
  more.textContent = `See the ${name}`;
  for (const a of strip.querySelectorAll<HTMLElement>("[data-model]")) a.dataset.model === slug ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
  strip.dispatchEvent(new Event("model"));
});

// Have the list ready before anybody asks for it.
const ready = () => ("requestIdleCallback" in window ? requestIdleCallback(() => lineUp().catch(() => {}), { timeout: 4000 }) : setTimeout(() => lineUp().catch(() => {}), 1500));
document.readyState === "complete" ? ready() : addEventListener("load", ready, { once: true });

// Choosing a price shows only the motorcycles that fit.
const group = document.querySelector<HTMLElement>("[data-bands]")!;
const tiles = document.querySelector<HTMLElement>("[data-tiles]")!;
const buttons = [...group.querySelectorAll("button")];
group.hidden = false;
for (const b of buttons)
  b.addEventListener("click", () => {
    tiles.classList.add("whole");
    for (const x of buttons) x.setAttribute("aria-pressed", String(x === b));
    for (const t of tiles.querySelectorAll<HTMLElement>("[data-band]")) t.hidden = Boolean(b.dataset.pick) && t.dataset.band !== b.dataset.pick;
  });
