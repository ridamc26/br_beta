// Prepares every motorcycle picture before the site is built.
//
// Royal Enfield publishes 36 photos of each motorcycle in each colour, taken all
// the way round. This script fetches them, stands every motorcycle on the same
// turntable at the same size, works out in which order they turn, and saves
// small files into public/_astro/bikes. The site then never waits for another
// server, and browsers keep the files for a year because the names change when
// the pictures do. It also prepares the photos of each model on the road.
//
//   node scripts/pictures.mjs            everything (used by the Vercel build)
//   PICTURES_ONLY=classic-350,hunter-350 only these models
//   PICTURES_CHECK=1                     also writes contact sheets to public/_check
//
// Finished work is kept in node_modules/.cache, which Vercel carries from one
// build to the next, so only new or changed colours are fetched again.

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { paper } from "../src/lib/paper.js";
import { liftOff } from "./floor.mjs";

const VERSION = 6; // raise this to redo every picture
const FLOOR = 5; // the same, only for motorcycles photographed on a studio floor
const root = fileURLToPath(new URL("..", import.meta.url));
const HOST = process.env.PICTURES_HOST ?? "https://www.royalenfield.com/content/dam/";
const CACHE = path.join(root, "node_modules/.cache/pictures");
const FOLDER = "_astro/bikes";
const OUT = path.join(root, "public", FOLDER);
const CHECK = process.env.PICTURES_CHECK ? path.join(root, "public/_check") : null;
const only = process.env.PICTURES_ONLY?.split(",");

// The picture every motorcycle ends up in, and the turntable inside it.
const W = 800;
const H = 501;
const DISC = { cx: 400, cy: 392, a: 395, b: 98 };
const GROUND = 408; // where the tyres stand in the side view
const SIDES = [360, 480, 640]; // widths of the small side views; most screens share the first
const REST = 38; // resting view, in degrees from the side view towards the front

const models = JSON.parse(await readFile(path.join(root, "src/data/motorcycles.json"), "utf8")).filter((m) => !only || only.includes(m.slug));

const pagePhotos = JSON.parse(await readFile(path.join(root, "src/data/photos.json"), "utf8"));

sharp.concurrency(1); // two colours are prepared side by side instead
sharp.cache(false);

/* ------------------------------------------------------------- helpers */

const hash = (x, n = 10) => createHash("sha256").update(x).digest("hex").slice(0, n);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** Runs at most `n` jobs at a time. */
function limiter(n) {
  let free = n;
  const waiting = [];
  return async (job) => {
    if (free > 0) free--;
    else await new Promise((go) => waiting.push(go));
    try {
      return await job();
    } finally {
      if (waiting.length) waiting.shift()();
      else free++;
    }
  };
}
const online = limiter(16);

const download = (file) =>
  online(async () => {
    for (let attempt = 1; ; attempt++) {
      try {
        const r = await fetch(HOST + file, { signal: AbortSignal.timeout(40_000), headers: { "user-agent": "Mozilla/5.0 (Birbhum Riders website build)" } });
        if (r.status === 404 || r.status === 403) return null;
        if (!r.ok) throw new Error(`status ${r.status}`);
        if (!(r.headers.get("content-type") ?? "").startsWith("image/")) return null;
        return Buffer.from(await r.arrayBuffer());
      } catch (e) {
        if (attempt === 4) {
          console.warn(`  could not fetch ${file}: ${e.message}`);
          return null;
        }
        await new Promise((ok) => setTimeout(ok, 700 * attempt ** 2));
      }
    }
  });

/** ".../emerald1.png" counts 1, 2, 3; ".../black-gold-000.webp" counts 000, 001, 002. */
function frameFile(photo, i) {
  const [, start, number, end] = photo.match(/^(.*?)(\d+)(\.\w+)$/);
  const fromZero = number.length > 1 && /^0+$/.test(number);
  return start + (fromZero ? String(i).padStart(number.length, "0") : String(i + 1)) + end;
}

const decode = async (buffer) => {
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
};
const rawInput = (img) => ({ raw: { width: img.w, height: img.h, channels: 4 } });

/* ---------------------------------------------------------- turntable */

/** A black turntable with a rim in the motorcycle's colour, `k` times the base size. */
function turntable(k, rim) {
  const w = Math.round(W * k), h = Math.round(H * k);
  const out = Buffer.alloc(w * h * 4);
  const [r, g, b] = rim;
  // The rim is the side of the disc: thick in front, thin at the back.
  const inner = { x: DISC.cx * k, y: (DISC.cy - 1.5) * k, a: (DISC.a - 3) * k, b: (DISC.b - 4.5) * k };
  const outer = { x: DISC.cx * k, y: DISC.cy * k, a: DISC.a * k, b: DISC.b * k };
  const cover = (e, x, y) => {
    const dx = (x + 0.5 - e.x) / e.a, dy = (y + 0.5 - e.y) / e.b;
    const q = Math.hypot(dx, dy);
    const slope = Math.hypot(dx / e.a, dy / e.b) / (q || 1); // change of q for one pixel
    return clamp((1 - q) / (slope || 1) + 0.5);
  };
  for (let y = Math.floor(outer.y - outer.b) - 1; y < h; y++)
    for (let x = 0; x < w; x++) {
      const o = cover(outer, x, y);
      if (!o) continue;
      const i = (y * w + x) * 4, top = cover(inner, x, y);
      out[i] = r * (1 - top) + 6 * top;
      out[i + 1] = g * (1 - top) + 7 * top;
      out[i + 2] = b * (1 - top) + 8 * top;
      out[i + 3] = o * 255;
    }
  return { data: out, w, h };
}

/** Rim colour: the paint, made lighter where it would disappear against the wall. */
function rimColour(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
  const s = d ? (d / (1 - Math.abs(2 * l - 1))) * 0.88 : 0;
  const h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const light = clamp(l, 0.35, 0.86), c = (1 - Math.abs(2 * light - 1)) * s, x = c * (1 - Math.abs((h % 2) - 1)), m = light - c / 2;
  const [R, G, B] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h) % 6];
  return [R, G, B].map((v) => Math.round((v + m) * 255));
}

/** Some photo sets already show the turntable. Finds where it is, or returns null. */
function findDisc(img) {
  const { data, w, h } = img;
  const cx = w >> 1, solid = (x, y) => data[(y * w + x) * 4 + 3] >= 128;
  let best = { width: 0 };
  for (let y = Math.round(h * 0.6); y < h; y++) {
    let l = 0, r = w - 1;
    while (l < w && !solid(l, y)) l++;
    while (r > l && !solid(r, y)) r--;
    if (r - l > best.width) best = { width: r - l, l, r, y };
  }
  if (best.width < w * 0.9) return null;
  let bottom = h - 1;
  while (bottom > 0 && !solid(cx, bottom)) bottom--;
  // it must be dark across the front
  let dark = 0, seen = 0;
  const y = Math.round(best.y + (bottom - best.y) * 0.84);
  for (let x = cx - Math.round(w * 0.2); x < cx + w * 0.2; x += 2) {
    const i = (y * w + x) * 4;
    seen++;
    if (Math.max(data[i], data[i + 1], data[i + 2]) < 36) dark++;
  }
  return dark / seen > 0.7 ? { cx: (best.l + best.r) / 2, a: best.width / 2, bottom } : null;
}

/** Box around the solid part of a photo, ignoring floor haze and specks. */
function solidBox(img, level = 244) {
  const { data, w, h } = img;
  const cols = new Uint16Array(w), rows = new Uint16Array(h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] >= level) {
        cols[x]++;
        rows[y]++;
      }
  const first = (a) => a.findIndex((n) => n >= 4), last = (a) => a.length - 1 - [...a].reverse().findIndex((n) => n >= 4);
  return { l: first(cols), r: last(cols), t: first(rows), b: last(rows) };
}

/**
 * Lays `top` over `base` at (dx, dy). Both hold plain, not premultiplied, colour.
 * Some originals have a haze around the motorcycle that nobody can see but that
 * doubles the size of the file, so anything fainter than HAZE is left out.
 */
const HAZE = 10;
function lay(base, top, dx, dy) {
  for (let y = Math.max(0, -dy); y < top.h && y + dy < base.h; y++)
    for (let x = Math.max(0, -dx); x < top.w && x + dx < base.w; x++) {
      const s = (y * top.w + x) * 4, a = top.data[s + 3] / 255;
      if (top.data[s + 3] < HAZE) continue;
      const d = ((y + dy) * base.w + x + dx) * 4, under = (base.data[d + 3] / 255) * (1 - a), all = a + under;
      for (let c = 0; c < 3; c++) base.data[d + c] = (top.data[s + c] * a + base.data[d + c] * under) / all;
      base.data[d + 3] = all * 255;
    }
  return base;
}

/* -------------------------------------------------- one colour's photos */

/** Sets with a turntable already in them only need lining up. */
async function alignDisc(img, disc, k) {
  const scale = (DISC.a * k) / disc.a;
  const same = Math.abs(scale - 1) < 0.004;
  const fitted = same ? img : await resized(img, scale);
  const s = same ? 1 : scale;
  const empty = { data: Buffer.alloc(Math.round(W * k) * Math.round(H * k) * 4), w: Math.round(W * k), h: Math.round(H * k) };
  return lay(empty, fitted, Math.round(DISC.cx * k - disc.cx * s), Math.round((DISC.cy + DISC.b) * k - 1 - disc.bottom * s));
}

/** Sets on a pale studio floor: take the floor away and stand the motorcycle on our turntable. */
async function standOnDisc(img, fit, k, table) {
  const { img: clean, swept } = liftOff(img, fit);
  fit.swept = Math.max(fit.swept ?? 0, swept);
  const scale = fit.scale * k;
  const piece = await sharp(clean.data, rawInput(clean)).resize(Math.round(img.w * scale), Math.round(img.h * scale), { kernel: "lanczos3" }).raw().toBuffer({ resolveWithObject: true });
  const top = { data: piece.data, w: piece.info.width, h: piece.info.height };
  const base = { ...table, data: Buffer.from(table.data) };
  return lay(base, top, Math.round(DISC.cx * k - fit.axis * scale), Math.round(GROUND * k - fit.ground * scale));
}

/** Another size of a picture. Enlarged copies are sharpened a little for screens with fine pixels. */
const resized = async (img, k, sharpen = false) => {
  const job = sharp(img.data, rawInput(img)).resize(Math.round(img.w * k), Math.round(img.h * k), { kernel: "lanczos3" });
  const { data, info } = await (sharpen ? job.sharpen({ sigma: 0.9, m1: 0.4, m2: 1.4 }) : job).raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
};

/** Small grey copy used to compare views. */
async function sketch(img) {
  const w = 100, h = 63;
  const { data } = await sharp(img.data, rawInput(img)).resize(w, h, { fit: "fill" }).flatten({ background: "#6e6e6e" }).grayscale().raw().toBuffer({ resolveWithObject: true });
  const edge = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      edge[i] = Math.hypot(data[i + 1] - data[i - 1], data[i + w] - data[i - w]);
    }
  let mean = 0;
  for (const v of edge) mean += v / edge.length;
  let size = 0;
  for (let i = 0; i < edge.length; i++) size += (edge[i] -= mean) ** 2;
  size = Math.sqrt(size) || 1;
  for (let i = 0; i < edge.length; i++) edge[i] /= size;
  return { grey: data, edge };
}
const alike = (a, b) => a.edge.reduce((sum, v, i) => sum + v * b.edge[i], 0);
const change = (a, b) => a.grey.reduce((sum, v, i) => sum + Math.abs(v - b.grey[i]), 0) / a.grey.length;

/** How wide the motorcycle is above the turntable, and how much bright headlamp it shows. */
function shape(img, k) {
  const { data, w } = img;
  const floor = Math.round((DISC.cy - DISC.b - 6) * k), half = Math.round(46 * k);
  let l = w, r = 0, lamp = 0, tail = 0;
  const cols = new Uint16Array(w);
  for (let y = 0; y < floor; y++)
    for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 128) cols[x]++;
  for (let x = 0; x < w; x++)
    if (cols[x] >= 3) {
      l = Math.min(l, x);
      r = Math.max(r, x);
    }
  const mid = (l + r) / 2;
  for (let y = 0; y < floor; y++)
    for (let x = Math.round(mid - half); x < mid + half; x++) {
      const i = (y * w + x) * 4;
      if (data[i + 3] < 200) continue;
      const hi = Math.max(data[i], data[i + 1], data[i + 2]), lo = Math.min(data[i], data[i + 1], data[i + 2]);
      if (hi > 185 && hi - lo < 34) lamp++;
      if (data[i] > 120 && data[i + 1] < 60 && data[i + 2] < 70) tail++;
    }
  return { width: Math.max(0, r - l), lamp, tail };
}

/**
 * Puts the views in turning order and gives each one an angle: 0 is the side
 * view facing right, 90 the front, 180 facing left, 270 the back.
 * Royal Enfield's sets turn either way and in uneven steps, so equal angles here
 * mean equal visible change.
 */
function turningOrder(views, ref, hint) {
  const n = views.length, at = (i) => ((i % n) + n) % n;
  if (n < 12 || Math.max(...views.map((v) => change(v.sketch, views[0].sketch))) < 2.5) return null; // the same photo throughout
  const width = views.map((_, i) => (views[at(i - 1)].shape.width + 2 * views[i].shape.width + views[at(i + 1)].shape.width) / 4);
  const apart = (i, j) => Math.min(at(i - j), at(j - i));
  const narrow = width.indexOf(Math.min(...width));
  let other = -1;
  for (let i = 0; i < n; i++) if (apart(i, narrow) >= n / 4 && (other < 0 || width[i] < width[other])) other = i;
  let front = narrow, back = other, sure;
  if (ref) {
    const near = (i, view) => Math.max(...[-1, 0, 1].map((d) => alike(views[at(i + d)].sketch, view)));
    const one = near(narrow, ref.front) + near(other, ref.back), two = near(other, ref.front) + near(narrow, ref.back);
    if (two > one) [front, back] = [other, narrow];
    sure = Math.abs(one - two);
  } else {
    const face = (i) => views[i].shape.lamp - 2 * views[i].shape.tail;
    if (face(other) > face(narrow)) [front, back] = [other, narrow];
    sure = Math.abs(face(other) - face(narrow)) / 1000;
  }
  if (hint !== undefined) {
    // Checked by eye: `hint` is the number of the photo that shows the front.
    [front, back] = apart(narrow, hint) <= apart(other, hint) ? [narrow, other] : [other, narrow];
    sure = 9;
  }
  let start = 0;
  if (ref && hint === undefined) {
    const score = views.map((v) => alike(v.sketch, ref.side));
    const best = score.indexOf(Math.max(...score));
    if (score[0] < score[best] - 0.12) start = best;
  }
  const dir = at(front - start) < at(start - front) ? 1 : -1;
  const steps = Array.from({ length: n + 1 }, (_, j) => at(start + dir * j));
  const travelled = [0];
  for (let j = 1; j <= n; j++) travelled.push(travelled[j - 1] + change(views[steps[j]].sketch, views[steps[j - 1]].sketch));
  const jf = steps.indexOf(front), jb = steps.indexOf(back);
  if (!(jf > 0 && jb > jf)) return null;
  let jl = Math.round((jf + jb) / 2);
  for (let j = jf + 2; j < jb - 1; j++) if (width[steps[j]] * (1 - 0.004 * Math.abs(j - (jf + jb) / 2)) > width[steps[jl]] * (1 - 0.004 * Math.abs(jl - (jf + jb) / 2))) jl = j;
  const marks = [[0, 0], [jf, 90], [jl, 180], [jb, 270], [n, 360]];
  const order = [];
  for (let j = 0; j < n; j++) {
    const m = marks.findLastIndex(([mj]) => mj <= j);
    const [j0, a0] = marks[m], [j1, a1] = marks[m + 1];
    const angle = a0 + ((travelled[j] - travelled[j0]) / (travelled[j1] - travelled[j0] || 1)) * (a1 - a0);
    if (order.length && angle - order.at(-1).angle < 3.5) continue; // too close to the last one to matter
    order.push({ i: steps[j], angle: Math.round(angle * 10) / 10 });
  }
  while (order.length && 360 - order.at(-1).angle < 3.5) order.pop();
  return { order, front, back, start, dir, sure: Math.round(sure * 100) / 100 };
}

/** Several pictures in one file: count, then number and length of each, then the pictures. */
function pack(list) {
  const head = Buffer.alloc(4 + list.length * 8);
  head.writeUInt32LE(list.length, 0);
  list.forEach(({ at, file }, n) => {
    head.writeUInt32LE(at, 4 + n * 8);
    head.writeUInt32LE(file.length, 8 + n * 8);
  });
  return Buffer.concat([head, ...list.map((x) => x.file)]);
}

const references = new Map();

async function prepareColour(model, colour) {
  const files = await Promise.all(Array.from({ length: 36 }, (_, i) => download(frameFile(colour.photo, i))));
  const have = files.map((file, i) => ({ file, i })).filter((x) => x.file);
  if (!have.length) return null;

  const rim = rimColour(colour.paint);
  const first = await decode(have[0].file);
  const hasDisc = findDisc(first);
  // Large originals keep more detail in every view.
  const k = !hasDisc && first.w >= 1400 ? 1.25 : 1;
  const table = hasDisc ? null : turntable(k, rim);
  let fit = null;
  if (!hasDisc) {
    // Measured twice: marks on the floor must not count as part of the motorcycle.
    const rough = solidBox(first);
    const box = solidBox(liftOff(first, { top: rough.t, ground: rough.b }).img);
    fit = { top: box.t, ground: box.b, axis: first.w / 2, scale: (0.735 * W * (model.stage ?? 1.03)) / (box.r - box.l), solid: colour.floor === "solid" };
  }
  const build = async (buffer, size, ring) => {
    const img = await decode(buffer);
    return hasDisc ? alignDisc(img, hasDisc, size) : standOnDisc(img, fit, size, ring);
  };

  const views = [];
  for (const { file, i } of have) {
    const img = await build(file, k, table);
    views.push({ i, file, img, sketch: await sketch(img), shape: shape(img, k) });
  }

  const ref = references.get(model.slug);
  const turn = turningOrder(views, ref, colour.front);
  if (turn && !ref)
    references.set(model.slug, { side: views[turn.start].sketch, front: views[turn.front].sketch, back: views[turn.back].sketch });

  const out = { files: {}, info: {} };
  const save = (name, ext, data) => {
    const file = `${name}.${hash(data)}.${ext}`;
    out.files[file] = data;
    return `/${FOLDER}/${file}`;
  };
  const avif = (img, quality, effort) => sharp(img.data, rawInput(img)).avif({ quality, effort }).toBuffer();
  const webp = (img, quality) => sharp(img.data, rawInput(img)).webp({ quality, alphaQuality: 90, effort: 4 }).toBuffer();
  const base = `${model.slug}/${colour.id}`;

  // The still picture
  const rest = turn ? turn.order.reduce((a, b) => (Math.abs(b.angle - REST) < Math.abs(a.angle - REST) ? b : a)) : { i: 0, angle: 0 };
  const still = views[rest.i];
  const small = k === 1 ? still.img : await resized(still.img, 1 / k);
  out.info.still = [{ w: W, avif: save(base, "avif", await avif(small, 56, 3)), webp: save(base, "webp", await webp(small, 80)) }];
  const big = k > 1 ? await build(still.file, 1.7, turntable(1.7, rim)) : await resized(still.img, 1.5, true);
  out.info.still.push({ w: big.w, avif: save(`${base}-large`, "avif", await avif(big, 52, 3)), webp: save(`${base}-large`, "webp", await webp(big, 76)) });

  // All the way round: a dozen views first, the ones in between second
  if (turn) {
    const { order } = turn;
    const from = order.indexOf(rest);
    const away = (o) => Math.abs(((o.angle - rest.angle + 540) % 360) - 180);
    const early = new Set(Array.from({ length: 12 }, (_, q) => (rest.angle + q * 30) % 360).map((want) => order.reduce((a, b) => (Math.abs(((b.angle - want + 540) % 360) - 180) < Math.abs(((a.angle - want + 540) % 360) - 180) ? b : a))));
    const list = [];
    for (const [at, o] of order.entries()) list.push({ at, o, file: await avif(views[o.i].img, 47, 1) });
    const sorted = list.sort((a, b) => away(a.o) - away(b.o));
    out.info.turn = {
      angles: order.map((o) => o.angle),
      rest: from,
      near: save(`${base}-a`, "bin", pack(sorted.filter((x) => early.has(x.o)))),
      all: save(`${base}-b`, "bin", pack(sorted.filter((x) => !early.has(x.o)))),
    };
    out.info.bytes = list.reduce((n, x) => n + x.file.length, 0);
  }
  out.info.note = `${hasDisc ? "disc" : `floor, ${(fit.swept * 100).toFixed(1)}% swept,`} ${first.w}x${first.h}, ${have.length} photos, ${turn ? `${turn.order.length} views, front ${views[turn.front].i}, back ${views[turn.back].i}, start ${views[turn.start].i}, ${turn.dir > 0 ? "forwards" : "backwards"}, sure ${turn.sure}` : "one view only"}`;

  // A row of small views for checking by eye. It never reaches the website.
  {
    const wanted = turn ? Array.from({ length: 11 }, (_, q) => (q ? (q - 1) * 36 : REST)) : [0];
    const cells = [];
    for (const [n, want] of wanted.entries()) {
      const o = turn ? turn.order.reduce((a, b) => (Math.abs(((b.angle - want + 540) % 360) - 180) < Math.abs(((a.angle - want + 540) % 360) - 180) ? b : a)) : { i: 0 };
      cells.push({ left: n * 170, top: 0, input: await sharp(views[o.i].img.data, rawInput(views[o.i].img)).resize(170, 106).png().toBuffer() });
    }
    out.files["row.png"] = await sharp({ create: { width: 11 * 170, height: 106, channels: 4, background: colour.wall } }).composite(cells).png().toBuffer();
  }
  return out;
}

/* ------------------------------------------------ one picture per model */

/**
 * Where the rider sits and where the underside is, in percent of the side view.
 * The seat is lowest between the pillion seat and the tank. The model pages
 * draw the seat height and the ground clearance there.
 */
function findSeat({ data, w }, { left, top, width, height }) {
  const edge = (percent, fromTop) => {
    const x = left + Math.round((width - 1) * (percent / 100));
    for (let i = 0; i < height; i++) {
      const y = fromTop ? i : height - 1 - i;
      if (data[((top + y) * w + x) * 4 + 3] > 150) return Math.round((y / height) * 1000) / 10;
    }
    return 0;
  };
  const lowest = (from, to, fromTop) => {
    let best = [from, 0];
    for (let x = from; x <= to; x++) if (edge(x, fromTop) > best[1]) best = [x, edge(x, fromTop)];
    return best;
  };
  return { seat: lowest(32, 44, true), under: lowest(48, 56, false) };
}

async function prepareSide(model) {
  const buffer = model.side && (await download(model.side));
  if (!buffer) return null;
  const img = await decode(buffer);
  const box = solidBox(img, 60);
  if (box.l < 0 || box.r <= box.l) return null;
  const area = { left: box.l, top: box.t, width: box.r - box.l + 1, height: box.b - box.t + 1 };
  const out = { files: {}, info: { w: 640, h: Math.round((640 * area.height) / area.width), sizes: [], ...findSeat(img, area) } };
  for (const w of SIDES) {
    const cut = await sharp(img.data, rawInput(img)).extract(area).resize({ width: w }).raw().toBuffer({ resolveWithObject: true });
    const input = { raw: { width: cut.info.width, height: cut.info.height, channels: 4 } };
    const size = { w };
    for (const [ext, file] of [["avif", await sharp(cut.data, input).avif({ quality: 56, effort: 5 }).toBuffer()], ["webp", await sharp(cut.data, input).webp({ quality: 80, alphaQuality: 90, effort: 5 }).toBuffer()]]) {
      const name = `${model.slug}/side-${w}.${hash(file)}.${ext}`;
      out.files[name] = file;
      size[ext] = `/${FOLDER}/${name}`;
    }
    out.info.sizes.push(size);
  }
  return out;
}

/** A photo of the motorcycle on the road, or of the workshop. */
async function preparePhoto(id, file, crop) {
  let buffer = await download(file);
  if (!buffer) return null;
  // In photos.json, "crop" is left, top, width and height, to leave out words in the photo.
  if (crop) buffer = await sharp(buffer).extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] }).png().toBuffer();
  const { width, height } = await sharp(buffer).metadata();
  const out = { files: {}, info: { w: width, h: height, sizes: [] } };
  const widths = new Set([640, 1120, 1760].map((w) => Math.min(w, width)));
  for (const w of widths) {
    const small = sharp(buffer).resize({ width: w }).flatten({ background: "#ffffff" });
    const size = { w };
    for (const [ext, data] of [["avif", await small.clone().avif({ quality: 50, effort: 3 }).toBuffer()], ["webp", await small.clone().webp({ quality: 74, effort: 4 }).toBuffer()]]) {
      const name = `${id}-${w}.${hash(data)}.${ext}`;
      out.files[name] = data;
      size[ext] = `/${FOLDER}/${name}`;
    }
    out.info.sizes.push(size);
  }
  out.files["row.png"] = await sharp(buffer).resize(620, 350, { fit: "cover" }).png().toBuffer();
  return out;
}

/** Picture shown when a page is shared on WhatsApp or Facebook. */
async function prepareShare(model, still) {
  // The same studio as on the pages: a pale wall, the black floor and the gold line.
  const width = 980, top = 8, floor = Math.round(top + (width * H * 0.574) / W);
  const back = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="g" cx=".5" cy=".3" r=".62"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".78" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="630" fill="${paper(model.colours[0].wall)}"/><rect width="1200" height="630" fill="url(#g)"/><rect y="${floor}" width="1200" height="${630 - floor}" fill="#030304"/><rect y="${floor}" width="1200" height="2" fill="#ab8850"/></svg>`);
  const bike = await sharp(still).resize(width).png().toBuffer();
  const file = await sharp(back).composite([{ input: bike, left: (1200 - width) / 2, top }]).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  const name = `${model.slug}/share.${hash(file)}.jpg`;
  return { files: { [name]: file }, info: { src: `/${FOLDER}/${name}` } };
}

/* ----------------------------------------------------------------- run */

const place = (key) => path.join(CACHE, hash(`${VERSION} ${key}`, 20));

async function remembered(key, make, again = false) {
  const dir = place(key);
  const list = path.join(dir, "info.json");
  if (existsSync(list) && !again) {
    const { info, names } = JSON.parse(await readFile(list, "utf8"));
    return { info, dir, names, old: true };
  }
  const made = await make();
  if (!made) return null;
  await mkdir(dir, { recursive: true });
  const names = Object.keys(made.files);
  await Promise.all(names.map((n) => writeFile(path.join(dir, n.replaceAll("/", "__")), made.files[n])));
  await writeFile(list, JSON.stringify({ info: made.info, names }));
  return { info: made.info, dir, names };
}
async function publish(result) {
  for (const n of result.names) {
    if (n === "row.png") continue;
    const to = path.join(OUT, n);
    await mkdir(path.dirname(to), { recursive: true });
    await copyFile(path.join(result.dir, n.replaceAll("/", "__")), to);
  }
}

const began = Date.now();
const pictures = { models: {}, photos: {} };
const rows = [];
const shots = [];
const working = limiter(2);
let made = 0, kept = 0, missing = 0, bytes = 0;

async function prepareModel(model) {
  const entry = { side: null, share: null, photos: [], colours: {} };
  pictures.models[model.slug] = entry;
  const side = await remembered(`side 2 ${SIDES} ${model.side}`, () => prepareSide(model));
  if (side) {
    await publish(side);
    entry.side = side.info;
  } else console.warn(`  ${model.slug}: no side picture`);

  for (const [n, photo] of model.photos.entries()) entry.photos.push(await photoOf(`${model.slug}/photo-${n + 1}`, photo.file));

  // The first colour shows which end is the front; the others are compared with it.
  const [first] = model.colours;
  // Raise FLOOR to redo only the sets that stand on a studio floor.
  const key = (colour) => `${model.slug} ${model.stage ? `${model.stage} ${FLOOR}` : ""} ${first.id} ${first.front} ${JSON.stringify(colour)}`;
  const work = model.colours.some((c) => !existsSync(path.join(place(key(c)), "info.json")));
  for (const colour of model.colours) {
    // If any colour is new, the first one is done again too, for the comparison.
    const result = await remembered(key(colour), () => prepareColour(model, colour), work && colour === first);
    if (!result) {
      missing++;
      console.warn(`  ${model.slug} ${colour.id}: no photos, the page will use Royal Enfield's address`);
      continue;
    }
    result.old ? kept++ : made++;
    await publish(result);
    const { note, bytes: size = 0, ...info } = result.info;
    bytes += size;
    entry.colours[colour.id] = info;
    console.log(`  ${model.slug} ${colour.id}: ${note}, ${Math.round(size / 1024)} KB${result.old ? " (kept)" : ""}`);
    rows.push({ name: `${model.slug} ${colour.id}`, file: path.join(result.dir, "row.png") });
  }
  const hero = entry.colours[model.colours[0].id]?.still.at(-1);
  if (hero) {
    const share = await remembered(`share 2 ${hero.webp} ${model.colours[0].wall}`, async () => prepareShare(model, await readFile(path.join(root, "public", hero.webp))));
    await publish(share);
    entry.share = share.info.src;
  }
}

async function photoOf(id, file, crop) {
  const result = await remembered(`photo ${id} ${file}${crop ? ` ${crop}` : ""}`, () => preparePhoto(id, file, crop));
  if (!result) {
    console.warn(`  no photo at ${file}, the page will do without it`);
    return null;
  }
  result.old ? kept++ : made++;
  await publish(result);
  shots.push({ name: id, file: path.join(result.dir, "row.png") });
  return result.info;
}

await Promise.all([
  ...models.map((m) => working(() => prepareModel(m))),
  ...Object.entries(pagePhotos).map(([id, photo]) => working(async () => (pictures.photos[id] = await photoOf(`pages/${id}`, photo.file, photo.crop)))),
]);

await writeFile(path.join(root, "src/data/pictures.json"), JSON.stringify(pictures));

if (CHECK) {
  await mkdir(CHECK, { recursive: true });
  rows.sort((a, b) => a.name.localeCompare(b.name));
  for (let s = 0; s * 12 < rows.length; s++) {
    const part = rows.slice(s * 12, s * 12 + 12);
    await sharp({ create: { width: 1870, height: part.length * 106, channels: 3, background: "#222" } })
      .composite(part.map((r, n) => ({ input: r.file, left: 0, top: n * 106 })))
      .jpeg({ quality: 78 })
      .toFile(path.join(CHECK, `sheet-${s + 1}.jpg`));
  }
  shots.sort((a, b) => a.name.localeCompare(b.name));
  for (let s = 0; s * 9 < shots.length; s++) {
    const part = shots.slice(s * 9, s * 9 + 9);
    await sharp({ create: { width: 1860, height: Math.ceil(part.length / 3) * 350, channels: 3, background: "#222" } })
      .composite(part.map((r, n) => ({ input: r.file, left: (n % 3) * 620, top: Math.floor(n / 3) * 350 })))
      .jpeg({ quality: 74 })
      .toFile(path.join(CHECK, `photos-${s + 1}.jpg`));
  }
  await writeFile(path.join(CHECK, "photos.txt"), shots.map((r, n) => `${Math.floor(n / 9) + 1}.${(n % 9) + 1} ${r.name}`).join("\n"));
  await writeFile(path.join(CHECK, "rows.txt"), rows.map((r, n) => `${Math.floor(n / 12) + 1}.${(n % 12) + 1} ${r.name}`).join("\n"));
}

const files = existsSync(OUT) ? (await readdir(OUT, { recursive: true })).length : 0;
console.log(`Pictures ready in ${Math.round((Date.now() - began) / 1000)} s: ${made} new, ${kept} kept, ${missing} missing, ${files} files, turning views ${Math.round(bytes / 1024 / 1024)} MB`);
