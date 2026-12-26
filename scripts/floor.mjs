// Takes the pale studio floor out of a photo and keeps only the motorcycle.
//
// Royal Enfield's larger photos stand on a floor that is almost see-through. Where
// the floor's shadow ends, thin broken lines are left behind. They are removed by
// shape: whatever is thinner than a cable or not joined to the motorcycle goes.

const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => ((x = clamp((x - a) / (b - a))), x * x * (3 - 2 * x));

/** Grows (or, with `value` 0, shrinks) the marked area of a mask by `r` pixels in every direction. */
function grow(mask, w, h, r, value = 1) {
  const pass = (from, count, length, step, stride) => {
    const to = new Uint8Array(from.length);
    for (let line = 0; line < count; line++) {
      const start = line * stride;
      let last = -1e9;
      // forwards, then backwards: how far is the nearest pixel of this value?
      for (let i = 0, p = start; i < length; i++, p += step) {
        if (from[p] === value) last = i;
        to[p] = i - last <= r ? 1 : 0;
      }
      last = 1e9;
      for (let i = length - 1, p = start + (length - 1) * step; i >= 0; i--, p -= step) {
        if (from[p] === value) last = i;
        if (last - i <= r) to[p] = 1;
      }
    }
    if (value === 0) for (let i = 0; i < to.length; i++) to[i] ^= 1;
    return to;
  };
  return pass(pass(mask, h, w, 1, w), w, h, w, 1);
}

/** Marks everything that can be reached from the starting pixels without leaving the open area. */
function reach(open, w, h, starts) {
  const seen = new Uint8Array(w * h), stack = [];
  const go = (p) => {
    if (open[p] && !seen[p]) {
      seen[p] = 1;
      stack.push(p);
    }
  };
  starts.forEach(go);
  while (stack.length) {
    const p = stack.pop(), x = p % w;
    if (x) go(p - 1);
    if (x < w - 1) go(p + 1);
    if (p >= w) go(p - w);
    if (p < w * (h - 1)) go(p + w);
  }
  return seen;
}

/**
 * Returns the photo without its floor, and how much of the picture was swept away
 * after the floor itself. `box` says where the motorcycle's top and tyres are.
 */
export function liftOff(img, box) {
  const { w, h } = img, data = Buffer.from(img.data);
  const thin = w >= 1300 ? 2 : 1; // half the thickness of a line, in pixels of this photo
  const at = (y) => (y - box.top) / (box.ground - box.top);
  const y0 = Math.max(0, Math.floor(box.top + 0.52 * (box.ground - box.top))), rows = h - y0;
  // Only near the ground: windscreens further up are meant to be see-through.
  const low = Float32Array.from({ length: rows }, (_, y) => smooth(0.52, 0.68, at(y + y0)));

  const solid = new Uint8Array(w * rows);
  let all = 0, swept = 0;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < w; x++) {
      const i = ((y + y0) * w + x) * 4 + 3, a = data[i];
      if (a && a < 254) data[i] = a * (1 - low[y] + low[y] * smooth(236, 253, a));
      if (data[i] >= 90) solid[y * w + x] = 1;
      all += data[i];
    }

  // What the open air around the motorcycle reaches is outside. The wheels are
  // closed rings, so their spokes are safe inside.
  const edge = [];
  for (let y = 0; y < rows; y++) edge.push(y * w, y * w + w - 1);
  for (let x = 0; x < w; x++) edge.push((rows - 1) * w + x);
  const air = reach(grow(solid, w, rows, thin).map((v) => v ^ 1), w, rows, edge);
  const body = grow(air, w, rows, thin).map((v) => v ^ 1);

  // Shrinking removes thin lines, and only parts joined to the upper half count.
  const core = grow(body, w, rows, thin, 0);
  const top = [];
  for (let x = 0; x < w; x++) for (let y = 0; y < 3; y++) top.push(y * w + x);
  const keep = grow(reach(core, w, rows, top), w, rows, thin + 2);

  for (let y = 0; y < rows; y++) {
    if (!low[y]) continue;
    for (let x = 0; x < w; x++) {
      if (keep[y * w + x]) continue;
      const i = ((y + y0) * w + x) * 4 + 3, less = data[i] * low[y];
      swept += less;
      data[i] -= less;
    }
  }
  return { img: { data, w, h }, swept: swept / (all || 1) };
}
