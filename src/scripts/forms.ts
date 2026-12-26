// Small helps for the booking forms. Every form also works without this file.

const zone = "Asia/Kolkata";
const plain = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: zone, dateStyle: "short" }).format(d);

// Only days that can be booked. Set here because finished pages are kept for a while.
for (const field of document.querySelectorAll<HTMLInputElement>("input[type=date][data-days]")) {
  const now = Date.now();
  field.min = plain(new Date(now));
  field.max = plain(new Date(now + Number(field.dataset.days) * 86400_000));
}

for (const form of document.querySelectorAll<HTMLFormElement>("form[data-send]")) {
  const button = form.querySelector<HTMLButtonElement>("button:not([type=button])")!;
  const label = button.textContent;
  form.addEventListener("submit", (e) => {
    if (button.disabled) return e.preventDefault();
    button.disabled = true;
    button.textContent = form.dataset.send!;
  });
  // The page can come back from the browser's memory after "Back".
  addEventListener("pageshow", () => {
    button.disabled = false;
    button.textContent = label;
  });
}

const problem = document.querySelector<HTMLElement>(".alert, .input[aria-invalid=true]");
if (problem) {
  problem.closest("form")?.scrollIntoView({ block: "start" });
  document.querySelector<HTMLElement>(".input[aria-invalid=true]")?.focus({ preventScroll: true });
}

// Fills in the details of a signed-in customer.
interface Mine {
  name: string;
  mobile: string;
  email: string;
  saved: string[];
  garage: { motorcycle: string; registration: string | null }[];
}
export const mine: Promise<Mine | null> = /(?:^|; )br_in=1/.test(document.cookie)
  ? fetch("/api/me").then((r) => (r.status === 200 ? r.json() : null)).catch(() => null)
  : Promise.resolve(null);

mine.then((me) => {
  if (!me) return;
  for (const field of document.querySelectorAll<HTMLInputElement>("[data-mine]")) field.value ||= me[field.dataset.mine as "name" | "mobile" | "email"];
  const motorcycle = document.querySelector<HTMLSelectElement>("[data-my-motorcycle]"), number = document.querySelector<HTMLInputElement>("[data-my-registration]");
  if (!motorcycle || !number || !me.garage.length) return;
  motorcycle.value ||= me.garage[0].motorcycle;
  const fill = () => {
    const own = me.garage.find((g) => g.motorcycle === motorcycle.value);
    if (own && (!number.value || me.garage.some((g) => g.registration === number.value))) number.value = own.registration ?? "";
  };
  fill();
  motorcycle.addEventListener("change", fill);
});
