// A tile that is pressed grows into the wall of the page it opens, and going
// back puts it in its place again. See "moving between pages" in site.css.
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
  const stage = document.querySelector<HTMLElement>(".stage"), bike = tile.querySelector<HTMLElement>("img");
  const own = stage?.querySelector<HTMLElement>(".turn picture");
  if (stage) stage.style.viewTransitionName = "none";
  if (own) own.style.viewTransitionName = "none";
  tile.style.viewTransitionName = "wall";
  if (bike) bike.style.viewTransitionName = "bike";
  const undo = () => [stage, own, tile, bike].forEach((x) => x && (x.style.viewTransitionName = ""));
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
  const box = tile?.getBoundingClientRect();
  if (tile && box && box.bottom > 0 && box.top < innerHeight) name(tile, swap);
});

export {};
