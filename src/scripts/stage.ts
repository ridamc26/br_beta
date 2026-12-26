// The turning motorcycle. Royal Enfield photographs every colour from 36 sides;
// this shows the photo that fits the angle, so no heavy 3D drawing is needed.
// Another colour is painted onto the wall from the swatch that was pressed. On
// the home page other motorcycles can be brought onto the turntable as well.

import type { Bike, View } from "../lib/line-up";
import type { Turn } from "../lib/motorcycles";
import { paint } from "./paint";

/** For other scripts that change what stands on the turntable. */
export interface Stage {
  readonly bike: Bike;
  /** Shows a motorcycle in one of its colours. The paint spreads from `by`. */
  show(bike: Bike, colour?: string, by?: Element): void;
}
export const stages = new Map<HTMLElement, Stage>();

const around = (a: number) => ((a % 360) + 360) % 360;
const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const line = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
/** Very slow or metered connections only fetch the views when somebody turns the motorcycle. */
const sparing = Boolean(line?.saveData || /2g/.test(line?.effectiveType ?? ""));

/** The photos of one colour: fetched in two files, unpacked as they arrive, drawn from memory. */
class Views {
  private files: (Blob | undefined)[];
  private ready = new Map<number, ImageBitmap>();
  private busy = new Set<number>();
  private near?: Promise<void>;
  private all?: Promise<void>;
  private closed = false;
  // Decoded photos are large, so phones keep fewer of them.
  private readonly keep = matchMedia("(max-width: 959px)").matches ? 14 : 36;

  constructor(readonly turn: Turn, private changed: () => void) {
    this.files = new Array(turn.angles.length);
  }
  first(priority: RequestPriority = "low") {
    return (this.near ??= this.fetch(this.turn.near, priority));
  }
  rest(priority?: RequestPriority) {
    return (this.all ??= this.first(priority).then(() => this.fetch(this.turn.all, "low")));
  }
  close() {
    this.closed = true;
    for (const b of this.ready.values()) b.close();
    this.ready.clear();
  }

  private async fetch(url: string, priority: RequestPriority) {
    const answer = await fetch(url, { priority });
    if (!answer.ok || !answer.body) throw new Error(`${url} answered ${answer.status}`);
    const reader = answer.body.getReader();
    let bytes = new Uint8Array(1 << 16), size = 0, next = 0, from = 0;
    let list: { at: number; length: number }[] | null = null;
    for (;;) {
      const { done, value } = await reader.read();
      if (this.closed) return void reader.cancel();
      if (value) {
        if (size + value.length > bytes.length) {
          const larger = new Uint8Array(Math.max(bytes.length * 2, size + value.length));
          larger.set(bytes.subarray(0, size));
          bytes = larger;
        }
        bytes.set(value, size);
        size += value.length;
      }
      const head = new DataView(bytes.buffer);
      if (!list && size >= 4 && size >= 4 + head.getUint32(0, true) * 8) {
        const n = head.getUint32(0, true);
        list = Array.from({ length: n }, (_, i) => ({ at: head.getUint32(4 + i * 8, true), length: head.getUint32(8 + i * 8, true) }));
        from = 4 + n * 8;
      }
      while (list && next < list.length && size >= from + list[next].length) {
        const { at, length } = list[next++];
        this.files[at] = new Blob([bytes.slice(from, from + length)], { type: "image/avif" });
        from += length;
        this.changed();
      }
      if (done) return;
    }
  }

  /** The best photo for this angle that can be drawn right now. */
  at(angle: number): { index: number; image: ImageBitmap | undefined } {
    let index = this.turn.rest, best = 999;
    for (const i of this.ready.keys()) {
      const d = apart(this.turn.angles[i], angle);
      if (d < best) [best, index] = [d, i];
    }
    return { index, image: this.ready.get(index) };
  }

  /** Unpacks the photos around an angle, a little further in the direction of travel. */
  prepare(angle: number, direction: number) {
    const { angles } = this.turn;
    const wanted = angles
      .map((a, i) => ({ i, d: apart(a, angle + direction * 14) }))
      .filter(({ i }) => this.files[i])
      .sort((a, b) => a.d - b.d)
      .slice(0, this.keep);
    for (const { i } of wanted.slice(0, 7))
      if (!this.ready.has(i) && !this.busy.has(i) && this.busy.size < 4) {
        this.busy.add(i);
        createImageBitmap(this.files[i]!)
          .then((image) => (this.closed ? image.close() : void this.ready.set(i, image)))
          .catch(() => (this.files[i] = undefined))
          .finally(() => {
            this.busy.delete(i);
            if (!this.closed) this.changed();
          });
      }
    if (this.ready.size > this.keep) {
      const stay = new Set(wanted.map((w) => w.i));
      for (const [i, image] of this.ready)
        if (!stay.has(i)) {
          image.close();
          this.ready.delete(i);
        }
    }
  }
}

export function startStage(stage: HTMLElement) {
  let bike: Bike = JSON.parse(stage.querySelector("[data-bike]")!.textContent!);
  const turn = stage.querySelector<HTMLElement>("[data-turn]")!;
  const canvas = turn.querySelector("canvas")!;
  const pen = canvas.getContext("2d")!;
  const mark = turn.querySelector<HTMLElement>("[data-mark]")!;
  const hint = turn.querySelector<HTMLElement>("[data-hint]")!;
  const swatches = stage.querySelector<HTMLElement>("[data-swatches]")!;
  const home = stage.dataset.home !== undefined;
  let picture = turn.querySelector("picture")!;
  let view = bike.views.find((v) => v.id === stage.dataset.colour) ?? bike.views[0];
  let photos: Views | null = null;
  let ahead: Promise<boolean> = Promise.resolve(false);
  let angle = 0, target = 0, heading = 1, drawn = -1, frame = 0, touched = false, held = false, avif = true;

  /* ------------------------------------------------------ turning */

  const rest = () => (view.turn ? view.turn.angles[view.turn.rest] : 38);
  const side = (a: number) => ["Right side", "Front right", "Front", "Front left", "Left side", "Back left", "Back", "Back right"][Math.round(around(a) / 45) % 8];

  function draw() {
    frame = 0;
    const gap = target - angle;
    if (Math.abs(gap) < 0.15) angle = target;
    else angle += gap * (held ? 0.5 : 0.16);
    if (gap) heading = Math.sign(gap);
    if (photos) {
      photos.prepare(around(angle), heading);
      const { index, image } = photos.at(around(angle));
      const resting = angle === target && !held && index === photos.turn.rest;
      if (resting) {
        // The still picture has more detail than the turning ones.
        turn.classList.remove("turned");
        canvas.hidden = true;
        drawn = -1;
      } else if (image && index !== drawn) {
        if (canvas.width !== image.width) [canvas.width, canvas.height] = [image.width, image.height];
        pen.clearRect(0, 0, canvas.width, canvas.height);
        pen.drawImage(image, 0, 0);
        canvas.hidden = false;
        turn.classList.add("turned");
        drawn = index;
      }
    }
    const r = (around(angle) * Math.PI) / 180;
    mark.style.transform = `translate(${(49.3 * Math.cos(r)).toFixed(2)}%, ${(28.2 + 19.2 * Math.sin(r)).toFixed(2)}%)`;
    mark.style.zIndex = Math.sin(r) < 0 ? "-1" : "";
    if (angle !== target || held) ask();
    else {
      turn.setAttribute("aria-valuenow", String(Math.round(around(angle))));
      turn.setAttribute("aria-valuetext", side(angle));
    }
  }
  const ask = () => (frame ||= requestAnimationFrame(draw));

  function use(v: View) {
    photos?.close();
    photos = v.turn ? new Views(v.turn, ask) : null;
    angle = target = rest();
    drawn = -1;
    turn.classList.toggle("ready", Boolean(photos));
    turn.classList.remove("turned");
    canvas.hidden = true;
    hint.hidden = !photos;
    if (photos) {
      turn.tabIndex = 0;
      turn.setAttribute("role", "slider");
      turn.setAttribute("aria-label", `Turn the ${bike.name}`);
      turn.setAttribute("aria-valuemin", "0");
      turn.setAttribute("aria-valuemax", "359");
      ahead = fetchAhead();
    } else {
      turn.removeAttribute("tabindex");
      turn.removeAttribute("role");
    }
    ask();
  }
  function fetchViews(everything: boolean, priority?: RequestPriority) {
    const mine = photos;
    const work = everything ? mine?.rest(priority) : mine?.first(priority);
    // If the photos cannot be fetched, the still picture simply stays.
    return work?.then(
      () => true,
      () => {
        if (mine === photos) turn.classList.remove("ready"), (hint.hidden = true), (photos = null);
        return false;
      },
    );
  }

  /** Fetches the views before anybody asks, once nothing on the screen is waiting. Tells whether all came. */
  async function fetchAhead() {
    const mine = photos;
    if (sparing) return false;
    await quiet();
    const began = performance.now();
    if (mine !== photos || !(await fetchViews(false))) return false;
    // On a slow line, or further down the page, the rest waits until somebody turns the motorcycle.
    if (mine !== photos || performance.now() - began > 4000 || turn.getBoundingClientRect().bottom < 0) return false;
    return Boolean(await fetchViews(true));
  }

  let startX = 0, startAngle = 0, speed = 0, lastX = 0, lastTime = 0;
  turn.addEventListener("pointerdown", (e) => {
    if (!photos || (e.pointerType === "mouse" && e.button !== 0)) return;
    fetchViews(true, "high");
    begin();
    held = true;
    startX = lastX = e.clientX;
    lastTime = e.timeStamp;
    startAngle = target = angle;
    speed = 0;
    turn.setPointerCapture(e.pointerId);
    turn.classList.add("held");
    ask();
  });
  turn.addEventListener("pointermove", (e) => {
    if (!held) return;
    // Dragging across two thirds of the picture turns the motorcycle once.
    const perPixel = 360 / (Math.min(turn.offsetWidth, innerWidth) * 0.95);
    target = startAngle - (e.clientX - startX) * perPixel;
    const time = e.timeStamp - lastTime;
    if (time > 0) speed = 0.6 * speed + 0.4 * ((-(e.clientX - lastX) * perPixel) / time);
    [lastX, lastTime] = [e.clientX, e.timeStamp];
    ask();
  });
  const drop = (e: PointerEvent) => {
    if (!held) return;
    held = false;
    turn.classList.remove("held");
    if (!calm.matches && e.type === "pointerup" && e.timeStamp - lastTime < 60) target += Math.max(-110, Math.min(110, speed * 190));
    ask();
  };
  turn.addEventListener("pointerup", drop);
  turn.addEventListener("pointercancel", drop);
  turn.addEventListener("dragstart", (e) => e.preventDefault());
  turn.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10, PageUp: 45, PageDown: -45 }[e.key];
    if (!photos || (step === undefined && e.key !== "Home")) return;
    e.preventDefault();
    fetchViews(true, "high");
    begin();
    target = step === undefined ? rest() + 360 * Math.round((angle - rest()) / 360) : target + step;
    ask();
  });
  function begin() {
    touched = true;
    turn.classList.add("touched");
  }

  /* --------------------------------------- colours and motorcycles */

  function pictureOf(v: View, of = bike) {
    const next = picture.cloneNode(true) as HTMLPictureElement;
    const set = (type: string, srcset?: string) => next.querySelector<HTMLSourceElement>(`source[type="image/${type}"]`)?.setAttribute("srcset", srcset ?? "");
    set("avif", v.avif);
    set("webp", v.webp);
    const img = next.querySelector("img")!;
    img.src = v.src;
    img.alt = `Royal Enfield ${of.name} in ${v.name}`;
    return next;
  }

  /** Name, price and colours of another motorcycle. */
  function label(b: Bike) {
    const name = stage.querySelector<HTMLElement>("[data-bike-name]")!;
    name.style.setProperty("--wide", `${b.wide}%`);
    name.style.setProperty("--tall", `${b.tall}%`);
    name.querySelectorAll("span").forEach((part, i) => (part.textContent = b.lines[i]));
    stage.querySelector("[data-bike-price]")!.textContent = b.price;
    stage.querySelector<HTMLAnchorElement>("[data-canteen]")!.href = `/csd-cpc?motorcycle=${b.slug}#ask`;
    swatches.replaceChildren(
      ...b.views.map((v) => {
        const a = Object.assign(document.createElement("a"), { href: `/motorcycles/${b.slug}?colour=${v.id}`, title: v.name, rel: "nofollow" });
        a.dataset.swatch = v.id;
        a.setAttribute("aria-label", v.name);
        a.style.setProperty("--paint", v.paint);
        a.append(document.createElement("i"));
        return a;
      }),
    );
  }

  async function show(b: Bike, id = b.views[0].id, by?: Element) {
    const v = b.views.find((x) => x.id === id);
    if (!v || v === view) return;
    const other = b !== bike;
    [bike, view] = [b, v];
    touched ||= other;
    paint(stage, v.wall, by);
    if (other) label(b);
    stage.querySelector("[data-colour-name]")!.textContent = v.name;
    for (const s of swatches.children as HTMLCollectionOf<HTMLElement>) s.dataset.swatch === id ? s.setAttribute("aria-current", "true") : s.removeAttribute("aria-current");
    stage.dispatchEvent(new CustomEvent("colour", { detail: id, bubbles: true }));
    if (other) stage.dispatchEvent(new CustomEvent("bike", { detail: b, bubbles: true }));

    const old = picture, next = pictureOf(v);
    next.classList.add("coming");
    old.after(next);
    await Promise.race([next.querySelector("img")!.decode().catch(() => {}), wait(6000)]);
    if (view !== v) return next.remove();
    picture = next;
    if (!avif) v.turn = null;
    use(v);
    void next.offsetWidth;
    next.classList.remove("coming");
    await wait(230);
    for (const p of turn.querySelectorAll("picture")) if (p !== picture && !p.classList.contains("coming")) p.remove();
  }
  const swatchAt = (e: Event) => (e.target as Element).closest<HTMLAnchorElement>("[data-swatch]");
  swatches.addEventListener("click", (e) => {
    const s = swatchAt(e);
    if (!s || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    show(bike, s.dataset.swatch!, s);
    if (!home) history.replaceState(history.state, "", s.href);
  });
  // Fetch the picture as soon as the pointer comes near.
  const near = new Set<View>();
  swatches.addEventListener("pointerover", (e) => {
    const v = bike.views.find((x) => x.id === swatchAt(e)?.dataset.swatch);
    if (!v || v === view || near.has(v)) return;
    near.add(v);
    pictureOf(v).querySelector("img")!.decode().catch(() => {});
  });
  stages.set(stage, { get bike() { return bike; }, show });

  /* -------------------------------------------------------- start */

  /** Waits until the page has loaded and every picture on the screen is there. */
  async function quiet() {
    if (document.readyState !== "complete") await new Promise((done) => addEventListener("load", done, { once: true }));
    for (let i = 0; i < 40; i++) {
      await new Promise<unknown>((done) => ("requestIdleCallback" in window ? requestIdleCallback(done, { timeout: 1500 }) : setTimeout(done, 300)));
      const missing = [...document.images].some((img) => {
        if (img.naturalWidth) return false;
        const box = img.getBoundingClientRect();
        return box.width > 0 && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
      });
      if (!missing) return;
      await wait(200);
    }
  }
  // The turning photos are AVIF files. The still picture tells whether this browser reads them.
  const img = picture.querySelector("img")!;
  const go = () => {
    if (picture.contains(img) === false) return;
    avif = /\.avif$/.test(img.currentSrc) && typeof createImageBitmap === "function";
    if (!avif) view.turn = null;
    use(view);
    if (home) turnOnce();
  };
  img.complete && img.currentSrc ? go() : img.addEventListener("load", go, { once: true });

  /** On the home page the motorcycle turns once, the first time it is seen. */
  async function turnOnce() {
    try {
      if (calm.matches || sessionStorage.getItem("turned")) return;
    } catch {
      return;
    }
    const mine = photos;
    if (!(await ahead) || touched || mine !== photos || scrollY > 260 || document.hidden) return;
    sessionStorage.setItem("turned", "1");
    const from = angle, start = performance.now(), length = 3600;
    const step = (now: number) => {
      if (touched || mine !== photos) return;
      const t = Math.min(1, (now - start) / length);
      angle = target = from + 360 * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);
      heading = 1;
      ask();
      if (t < 1) requestAnimationFrame(step);
      else angle = target = from;
    };
    requestAnimationFrame(step);
  }
}
