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
 * The lowest solid pixel of every column, and the columns that a string would touch
 * if it was pulled tight under the motorcycle. It is straight between the two tyres.
 */
function underside(solid, w, rows, from = 0) {
  const low = new Int32Array(w).fill(-1), string = [];
  for (let x = 0; x < w; x++) for (let y = rows - 1; y >= from; y--) if (solid(x, y)) { low[x] = y; break; }
  for (let x = 0; x < w; x++) {
    if (low[x] < 0) continue;
    while (string.length > 1) {
      const a = string.at(-2), b = string.at(-1);
      if ((b - a) * (low[x] - low[a]) - (low[b] - low[a]) * (x - a) >= 0) string.pop();
      else break;
    }
    string.push(x);
  }
  return { low, string };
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
  const { low, string } = underside(solid, w, rows);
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
 * Finds a solid piece of floor under the motorcycle, as in the photos of the Super
 * Meteor 650. Seen from the side it is a strip with air above it; from the front it
 * is a grey plate on both sides of the tyre, lighter than the rubber.
 */
function solidFloor(data, w, rows, y0, tall) {
  const index = (x, y) => ((y + y0) * w + x) * 4;
  const solid = (x, y) => data[index(x, y) + 3] >= 60;
  const lightAt = (i) => 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2];
  /** How light a grey pixel is; anything with a colour of its own counts as 0. */
  const grey = (x, y) => {
    const i = index(x, y), [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    return Math.max(r, g, b) - Math.min(r, g, b) > 26 ? 0 : lightAt(i);
  };
  const from = Math.round(0.14 * tall), most = Math.round(0.11 * tall), slim = 0.052 * tall, gap = 0.02 * tall;
  const { low, string } = underside(solid, w, rows, from);

  // Columns whose lowest point is close to the ground.
  const near = new Uint8Array(w);
  for (let n = 1; n < string.length; n++) {
    const a = string[n - 1], b = string[n], slope = (low[b] - low[a]) / (b - a);
    if (Math.abs(slope) > 0.5) continue;
    for (let x = a; x <= b; x++) if (low[x] >= 0 && low[a] + slope * (x - a) - low[x] <= 0.05 * tall) near[x] = 1;
  }
  /** Where the floor ends in this column if there is air above it, or -1. A tyre with its rim is thicker. */
  const strip = (x) => {
    let top = low[x], air = 0;
    while (top > from && low[x] - top < slim && solid(x, top - 1)) top--;
    if (low[x] - top >= slim) return -1;
    while (top - 1 - air > from && air < gap && !solid(x, top - 1 - air)) air++;
    return air >= gap - 1 ? top : -1;
  };
  /** Where it ends if a tyre stands on it: the floor is followed upwards until it turns dark. */
  const plate = (x, least, mean, few, end) => {
    let top = -1, dark = 0, sum = 0, n = 0;
    for (let y = low[x]; y >= end && solid(x, y); y--) {
      const l = grey(x, y);
      if (l >= least && l <= 175) [top, dark, sum, n] = [y, 0, sum + l, n + 1];
      else if (++dark > 4) break;
    }
    return n >= few && sum / n >= mean ? top : -1;
  };

  const cut = new Int32Array(w).fill(-1);
  for (let x = 0; x < w; x++) {
    if (!near[x]) continue;
    const top = strip(x);
    cut[x] = top >= 0 ? top : plate(x, 62, 68, 6, low[x] - most);
  }
  // On to both sides: round its ends, and into the shadow beside the tyre.
  for (const way of [1, -1])
    for (let x = way > 0 ? 1 : w - 2, run = 0; x > 0 && x < w - 1; x += way) {
      if (cut[x] >= 0) {
        run = 0;
        continue;
      }
      const last = cut[x - way];
      if (last < 0 || low[x] < 0 || Math.abs(low[x] - low[x - way]) > 4) continue;
      cut[x] = strip(x);
      if (cut[x] < 0 && near[x] && run++ < 0.09 * tall) cut[x] = plate(x, 42, 46, 1, Math.max(last - 2, low[x] - most));
    }
  const found = [];
  for (let a = 0, b; a < w; a = b + 1) {
    b = a;
    if (cut[a] < 0) continue;
    while (b + 1 < w && cut[b + 1] >= 0) b++;
    if (b - a < 0.02 * tall) continue;
    // With the light edge that is left where it touches the tyres.
    for (let x = Math.max(0, a - 2); x <= Math.min(w - 1, b + 2); x++) {
      const top = cut[Math.min(b, Math.max(a, x))];
      for (let y = Math.max(0, top - 3); y <= low[x]; y++) if (y >= top || lightAt(index(x, y)) > 40) found.push(y * w + x);
    }
  }
  return found;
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

  const tidy = () => {
    sweep();
    const strip = betweenTyres(data, w, rows, y0, tall);
    if (!strip.size) return;
    strip.forEach(drop);
    sweep();
  };
  tidy();
  if (box.solid) {
    solidFloor(data, w, rows, y0, tall).forEach(drop);
    tidy();
  }
  return { img: { data, w, h }, swept: swept / (all || 1) };
}
