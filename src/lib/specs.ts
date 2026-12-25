import type { Official } from "./official";

/** Specification rows, leaving out anything Royal Enfield has not published. */
export const specRows = (b: Pick<Official, "specs">): [string, string][] =>
  ([
    ["Engine", b.specs.engine],
    ["Power", b.specs.power],
    ["Torque", b.specs.torque],
    ["Gearbox", b.specs.gearbox],
    ["Seat height", b.specs.seat && `${b.specs.seat} mm`],
    ["Kerb weight", b.specs.kerb && `${b.specs.kerb} kg`],
    ["Fuel tank", b.specs.fuel && `${b.specs.fuel} litres`],
    ["Ground clearance", b.specs.clearance && `${b.specs.clearance} mm`],
  ] as [string, string | null][]).filter((r): r is [string, string] => Boolean(r[1]));
