import type { Bike } from "../lib/line-up";

let asked: Promise<Bike[]> | undefined;

/** Every motorcycle with its colours and pictures, fetched once, when it is first needed. */
export const lineUp = () =>
  (asked ??= fetch("/line-up.json")
    .then((r) => {
      if (!r.ok) throw new Error(`The line-up answered ${r.status}`);
      return r.json() as Promise<Bike[]>;
    })
    .catch((e) => {
      asked = undefined;
      throw e;
    }));
