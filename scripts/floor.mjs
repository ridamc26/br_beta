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
 * Finds the piece of floor that some photos still have between the two tyres: a
 * thin strip along the line from one tyre to the other, with air above it.
 */
function betweenTyres(data, w, rows, y0, tall) {
  const solid = (x, y) => data[((y + y0) * w + x) * 4 + 3] >= 60;
  const light = (x, y) => {
    const i = ((y + y0) * w + x) * 4;
    return 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2];
  };
  const low = new Int32Array(w).fill(-1);
  for (let x = 0; x < w; x++) for (let y = rows - 1; y >= 0; y--) if (solid(x, y)) { low[x] = y; break; }
  // A string pulled tight under the motorcycle touches both tyres and is straight between them.
  const string = [];
  for (let x = 0; x < w; x++) {
    if (low[x] < 0) continue;
    while (string.length > 1) {
      const a = string.at(-2), b = string.at(-1);
      if ((b - a) * (low[x] - low[a]) - (low[b] - low[a]) * (x - a) >= 0) string.pop();
      else break;
    }
    string.push(x);
  }
  // The level part of the string is the ground.
  const ground = new Float32Array(w).fill(-1);
  for (let n = 1; n < string.length; n++) {
    const a = string[n - 1], b = string[n], slope = (low[b] - low[a]) / (b - a);
    if (Math.abs(slope) <= 0.35) for (let x = a; x <= b; x++) ground[x] = low[a] + slope * (x - a);
  }
  const found = [];
  for (let a = 0, b; a < w; a = b + 1) {
    b = a;
    if (ground[a] < 0) continue;
    while (b + 1 < w && ground[b + 1] >= 0) b++;
    // For every column: how thick is the lowest piece, and how much air is above it?
    const size = b - a + 1, thick = new Int32Array(size), air = new Int32Array(size), strip = new Uint8Array(size);
    for (let c = 0; c < size; c++) {
      const y = low[a + c];
      if (y < 0 || ground[a + c] - y > 0.05 * tall) continue;
      let top = y;
      while (top > 0 && solid(a + c, top - 1)) top--;
      thick[c] = y - top + 1;
      while (top - 1 - air[c] >= 0 && !solid(a + c, top - 1 - air[c]) && air[c] < 0.1 * tall) air[c]++;
      if (top - air[c] <= 0) air[c] = 0.1 * tall;
    }
    // Rubber is never this thin. A strip counts only if it runs on for a while.
    for (let c = 0, from = -1; c <= size; c++) {
      const fits = c < size && thick[c] && thick[c] < 0.032 * tall && air[c] >= 0.05 * tall;
      if (fits && from < 0) from = c;
      if (!fits && from >= 0) {
        if (c - from >= 0.08 * tall) strip.fill(1, from, c);
        from = -1;
      }
    }
    if (!strip.includes(1)) continue;
    // Follow it on both sides: against and under the tyres it is lighter than the rubber.
    const gone = thick.map((t, c) => (strip[c] ? t : 0));
    for (const way of [1, -1])
      for (let c = way > 0 ? 0 : size - 1, last = 0, none = 0; c >= 0 && c < size; c += way) {
        if (strip[c]) [last, none] = [thick[c], 0];
        else if (last && thick[c]) {
          let up = 0;
          if (thick[c] <= last + 4 && air[c]) up = thick[c];
          else {
            // The strip can have a thin dark line at its edge or inside it.
            for (let n = 0, dark = 0; n < last + 6 && dark < 4; n++) {
              if (light(a + c, low[a + c] - n) > 46) [up, dark] = [n + 1, 0];
              else dark++;
            }
          }
          gone[c] = Math.max(gone[c], up);
          if (up) [last, none] = [Math.max(up, last - 1), 0];
          else if (++none > 14) last = 0;
        }
      }
    for (let c = 0; c < size; c++) if (gone[c]) for (let y = Math.max(0, low[a + c] - gone[c] - 1); y < Math.min(rows, low[a + c] + 3); y++) found.push(y * w + a + c);
  }
  return new Set(found);
}

/**
 * Finds a solid grey piece of floor under the motorcycle, as in the photos of the
 * Bullet 350 in Battalion Black. It is smooth and lighter than rubber, so it is
 * followed from its lower edge up to where the tyres begin.
 */
function solidFloor(data, w, rows, y0, tall) {
  const grey = (p) => {
    const i = (p + y0 * w) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
    if (data[i + 3] < 60 || Math.max(r, g, b) - Math.min(r, g, b) > 16) return 0;
    const light = 0.3 * r + 0.59 * g + 0.11 * b;
    return light >= 48 && light <= 170 ? light : 0;
  };
  const from = Math.round(0.3 * tall), seen = new Uint8Array(w * rows), found = [];
  for (let x = 0; x < w; x++) {
    let y = rows - 1;
    while (y >= from && data[((y + y0) * w + x) * 4 + 3] < 60) y--;
    if (y < from || seen[y * w + x] || !grey(y * w + x)) continue;
    const piece = [y * w + x];
    let left = x, right = x;
    seen[piece[0]] = 1;
    for (let n = 0; n < piece.length; n++) {
      const p = piece[n], l = grey(p), px = p % w;
      left = Math.min(left, px);
      right = Math.max(right, px);
      for (const q of [px ? p - 1 : -1, px < w - 1 ? p + 1 : -1, p - w, p + w]) {
        if (q < from * w || q >= seen.length || seen[q]) continue;
        const next = grey(q);
        if (!next || Math.abs(next - l) > 9) continue;
        seen[q] = 1;
        piece.push(q);
      }
    }
    if (right - left > 0.1 * tall && piece.length > 0.0015 * tall * tall) for (const p of piece) found.push(p);
  }
  // With the light edge that is left where it touches the tyres.
  const out = new Set(found);
  for (const p of found)
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) {
        const q = p + dy * w + dx, i = (q + y0 * w) * 4;
        if (q >= 0 && q < seen.length && 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2] > 40) out.add(q);
      }
  return out;
}

/**
 * Returns the photo without its floor, and how much of the picture was swept away
 * after the floor itself. `box` says where the motorcycle's top and tyres are.
 */
export function liftOff(img, box) {
  const { w, h } = img, data = Buffer.from(img.data), tall = box.ground - box.top;
  const thin = w >= 1300 ? 2 : 1; // half the thickness of a line, in pixels of this photo
  const y0 = Math.max(0, Math.floor(box.top + 0.52 * tall)), rows = h - y0;
  // Only near the ground: windscreens further up are meant to be see-through.
  const low = Float32Array.from({ length: rows }, (_, y) => smooth(0.52, 0.68, (y + y0 - box.top) / tall));

  let all = 0, swept = 0;
  for (let y = 0; y < rows; y++)
    for (let i = (y + y0) * w * 4 + 3, end = i + w * 4; i < end; i += 4) {
      const a = data[i];
      if (a && a < 254) data[i] = a * (1 - low[y] + low[y] * smooth(236, 253, a));
      all += data[i];
    }
  const drop = (p) => {
    const i = (p + y0 * w) * 4 + 3, less = data[i] * low[Math.floor(p / w)];
    swept += less;
    data[i] -= less;
  };

  /** Drops what is thin or not joined to the motorcycle. */
  const sweep = () => {
    const solid = new Uint8Array(w * rows);
    for (let p = 0, i = y0 * w * 4 + 3; p < solid.length; p++, i += 4) solid[p] = data[i] >= 90 ? 1 : 0;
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
    for (let y = 0; y < rows; y++) if (low[y]) for (let p = y * w; p < (y + 1) * w; p++) if (!keep[p]) drop(p);
  };

  sweep();
  if (box.solid) solidFloor(data, w, rows, y0, tall).forEach(drop);
  const strip = betweenTyres(data, w, rows, y0, tall);
  if (strip.size || box.solid) {
    strip.forEach(drop);
    sweep();
  }
  return { img: { data, w, h }, swept: swept / (all || 1) };
}
