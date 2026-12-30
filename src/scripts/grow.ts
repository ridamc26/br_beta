// The box of a tile that is pressed grows into the studio of the page it opens,
// and going back puts it in its place again. See "moving between pages" in site.css.
// Browsers without this kind of change between pages ignore all of it.

interface Swap extends Event {
  viewTransition: { finished: Promise<void> } | null;
  activation?: { entry: { url: string | null } | null; from: { url: string | null } | null } | null;
}
const pathOf = (url?: string | null) => (url ? new URL(url).pathname : "");
let pressed: HTMLElement | null = null;

document.addEventListener("click", (e) => {
  pressed = (e.target as Element).closest?.<HTMLElement>("a.tile") ?? null;
});

function name(tile: HTMLElement, swap: Swap) {
  const stage = document.querySelector<HTMLElement>(".stage");
  const box = tile.querySelector<HTMLElement>("picture"), bike = tile.querySelector<HTMLElement>("img");
  const own = stage?.querySelector<HTMLElement>(".turn picture");
  if (stage) stage.style.viewTransitionName = "none";
  if (own) own.style.viewTransitionName = "none";
  if (box) box.style.viewTransitionName = "wall";
  if (bike) bike.style.viewTransitionName = "bike";
  const undo = () => [stage, own, box, bike].forEach((x) => x && (x.style.viewTransitionName = ""));
  swap.viewTransition!.finished.then(undo, undo);
}

addEventListener("pageswap", (e) => {
  const swap = e as Swap;
  const to = pathOf(swap.activation?.entry?.url);
  if (swap.viewTransition && pressed?.isConnected && to === new URL((pressed as HTMLAnchorElement).href).pathname) name(pressed, swap);
});
addEventListener("pagereveal", (e) => {
  const swap = e as Swap;
  const from = pathOf((window as unknown as { navigation?: { activation?: Swap["activation"] } }).navigation?.activation?.from?.url);
  if (!swap.viewTransition || !from.startsWith("/motorcycles/")) return;
  const tile = [...document.querySelectorAll<HTMLAnchorElement>("a.tile")].find((t) => new URL(t.href).pathname === from);
  const seen = tile?.querySelector("picture")?.getBoundingClientRect();
  if (tile && seen && seen.bottom > 0 && seen.top < innerHeight) name(tile, swap);
});

export {};
