// The studio wall behind a motorcycle is a very light tint of its own colour, always
// equally light, so that dark letters can be read on it. Plain JavaScript, because
// scripts/pictures.mjs needs it as well.

const LIGHT = 0.912; // lightness of every wall
const STRONGEST = 0.0125; // how much colour a wall may have

const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v) => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)));

/** @param {string} hex any colour, such as "#0f4245" @returns {string} the wall */
export function paper(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  // To Oklab, where equal steps look equal; then the same hue again, light and pale.
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  let x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  let y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const strong = Math.hypot(x, y), k = strong ? Math.min(STRONGEST, strong * 0.2) / strong : 0;
  [x, y] = [x * k, y * k];
  const [L, M, S] = [LIGHT + 0.3963377774 * x + 0.2158037573 * y, LIGHT - 0.1055613458 * x - 0.0638541728 * y, LIGHT - 0.0894841775 * x - 1.291485548 * y].map((v) => v ** 3);
  return `#${[4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S].map((v) => fromLinear(v).toString(16).padStart(2, "0")).join("")}`;
}
