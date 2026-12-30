// The big names are set as large as their line allows. The server cannot measure
// letters, so this knows how wide each one is in our heading typeface, in
// hundredths of the letter size. A new model needs no extra work.
const wide: Record<string, number> = {
  A: 74, B: 69, C: 72, D: 81, E: 65, F: 61, G: 78, H: 84, I: 38, J: 43, K: 74, L: 65, M: 98, N: 78, O: 82, P: 64, Q: 80, R: 70, S: 56, T: 74, U: 75, V: 73, W: 105, X: 71, Y: 66, Z: 64,
  a: 49, b: 56, c: 47, d: 54, e: 48, f: 34, g: 55, h: 58, i: 28, j: 28, k: 52, l: 28, m: 87, n: 60, o: 55, p: 56, q: 54, r: 39, s: 39, t: 34, u: 57, v: 51, w: 77, x: 52, y: 52, z: 47,
  0: 62, 1: 39, 2: 54, 3: 54, 4: 53, 5: 52, 6: 53, 7: 48, 8: 55, 9: 53, " ": 26, "-": 36,
};
/** The space between big letters is this much tighter. The same as `letter-spacing` of .name in Stage.astro. */
const TIGHT = 2.5;

/** How many times wider than its letter size a name is. */
export const widthOf = (name: string) => Math.round([...name].reduce((sum, c) => sum + (wide[c] ?? 60) - TIGHT, 0)) / 100;
