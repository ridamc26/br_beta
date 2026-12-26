import { canteens } from "../lib/canteens";
import { dealer, map } from "../lib/dealer";
import { bySlug } from "../lib/motorcycles";
import { colourOf, nameOf } from "./catalogue";
import { dayName, daysFromToday, moment, today } from "./dates";
import { query } from "./db";
import { email, mobile, name, registration, shownMobile, text, type Problems } from "./fields";
import { later } from "./later";
import { link, mailCustomer, mailStaff } from "./mail";
import { visitor } from "./secrets";

export const kinds = {
  "test-ride": { name: "Test ride", asked: "a test ride" },
  service: { name: "Service", asked: "a service" },
  price: { name: "On-road price", asked: "an on-road price" },
  csd: { name: "CSD price", asked: "the CSD price" },
  cpc: { name: "CPC price", asked: "the CPC price" },
  finance: { name: "Loan", asked: "help with a loan" },
  exchange: { name: "Exchange", asked: "an exchange value" },
  message: { name: "Message", asked: "a reply" },
} as const;
export type Kind = keyof typeof kinds;
/** The name inside a sentence: "test ride", but still "CSD price". */
export const kindName = (kind: Kind) => kinds[kind].name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
/** Requests for a price: on the road, or through one of the canteens. */
const isPrice = (kind: Kind) => kind === "price" || kind === "csd" || kind === "cpc";

export const statuses = {
  new: { staff: "New", customer: "We will call you" },
  called: { staff: "Called", customer: "We have called you" },
  confirmed: { staff: "Confirmed", customer: "Confirmed" },
  finished: { staff: "Finished", customer: "Finished" },
  cancelled: { staff: "Cancelled", customer: "Cancelled" },
} as const;
export type Status = keyof typeof statuses;
export const isStatus = (s: string): s is Status => s in statuses;

export const times = {
  morning: "Morning, 9 AM to 12 noon",
  afternoon: "Afternoon, 12 noon to 4 PM",
  evening: "Evening, 4 PM to 7 PM",
  any: "Any time",
} as const;

export const work = ["Regular service", "Repair", "Accident repair", "Fit accessories", "Something else"] as const;
export const LAST_DAY = 60;

export interface Request {
  id: string;
  created_at: Date;
  updated_at: Date;
  kind: Kind;
  status: Status;
  customer_id: string | null;
  name: string;
  mobile: string;
  email: string | null;
  motorcycle: string | null;
  colour: string | null;
  day: string | null;
  part_of_day: keyof typeof times | null;
  registration: string | null;
  details: string | null;
  booked_for: Date | null;
  staff_note: string | null;
}

/** Columns to read; the plain date stays text so that no time zone can shift it. */
export const columns = `id, created_at, updated_at, kind, status, customer_id, name, mobile, email, motorcycle, colour,
  to_char(day, 'YYYY-MM-DD') as day, part_of_day, registration, details, booked_for, staff_note`;

export const motorcycleLine = (r: Pick<Request, "motorcycle" | "colour">) =>
  [nameOf(r.motorcycle), colourOf(r.motorcycle, r.colour)].filter(Boolean).join(", ") || null;
export const dayLine = (r: Pick<Request, "day" | "part_of_day">) =>
  r.day ? [dayName(r.day), r.part_of_day && r.part_of_day !== "any" ? r.part_of_day : null].filter(Boolean).join(", ") : null;

export type Taken = { ok: true; request: Request | null } | { ok: false; problems: Problems };

/** Checks a form from the website and saves it. */
export async function takeRequest(form: FormData, who: { customerId: string | null; address: string }): Promise<Taken> {
  const kind = text(form, "kind", 20) as Kind;
  if (!(kind in kinds)) return { ok: false, problems: { form: "This form is out of date. Please reload the page." } };
  // People never see this field, so only a robot fills it in.
  if (text(form, "website")) return { ok: true, request: null };

  const problems: Problems = {};
  const r = {
    kind,
    name: name(form, problems),
    mobile: mobile(form, problems),
    email: email(form, problems),
    motorcycle: text(form, "motorcycle", 60) || null,
    colour: text(form, "colour", 40) || null,
    day: text(form, "day", 10) || null,
    part_of_day: text(form, "time", 12) || null,
    registration: registration(form),
    details: null as string | null,
  };
  const model = r.motorcycle ? bySlug.get(r.motorcycle) : undefined;
  if (r.colour && !model?.colours.some((c) => c.id === r.colour)) r.colour = null;
  if (r.part_of_day && !(r.part_of_day in times)) r.part_of_day = null;

  const lines: string[] = [];
  const note = text(form, "details", 2000);

  if (kind === "test-ride" || kind === "service") {
    if (!r.day || !/^\d{4}-\d\d-\d\d$/.test(r.day) || Number.isNaN(Date.parse(r.day))) problems.day = "Please choose a day.";
    else if (r.day < today()) problems.day = "This day has passed. Please choose another.";
    else if (r.day > daysFromToday(LAST_DAY)) problems.day = `Please choose a day in the next ${LAST_DAY} days.`;
    r.part_of_day ??= "any";
  } else r.day = r.part_of_day = null;

  if ((kind === "test-ride" || isPrice(kind)) && !model) problems.motorcycle = "Please choose a motorcycle.";
  if (kind === "service") {
    if (!r.motorcycle) problems.motorcycle = "Please choose your motorcycle.";
    const chosen = work.filter((w) => form.getAll("work").includes(w));
    if (chosen.length) lines.push(`Work: ${chosen.join(", ")}`);
  }
  if (isPrice(kind)) {
    if (form.get("loan")) lines.push("Wants a loan");
    if (form.get("exchange")) lines.push("Has a motorcycle to exchange");
  }
  if (kind === "finance") {
    const down = Number(text(form, "down", 12)), months = Number(text(form, "months", 4));
    if (down > 0 && down < 5_000_000) lines.push(`Down payment: ₹${Math.round(down).toLocaleString("en-IN")}`);
    if (months > 0 && months <= 120) lines.push(`Loan period: ${Math.round(months)} months`);
  }
  if (kind === "exchange") {
    const old = text(form, "old", 100), year = text(form, "year", 4);
    if (old.length < 2) problems.old = "Please tell us which motorcycle or scooter you have.";
    else lines.push(`Has now: ${old}${/^\d{4}$/.test(year) ? `, ${year}` : ""}`);
  }
  if (kind === "message" && note.length < 3) problems.details = "Please write your question here.";
  if (note) lines.push(note);
  r.details = lines.join("\n") || null;
  if (kind !== "service") r.registration = kind === "exchange" ? r.registration : null;

  if (Object.keys(problems).length) return { ok: false, problems };

  const sender = visitor(who.address);
  const saved = await query(async (sql) => {
    const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from web.requests where sender = ${sender} and created_at > now() - interval '1 hour'`;
    if (n >= 8) return null;
    const [row] = await sql<Request[]>`insert into web.requests ${sql({ ...r, customer_id: who.customerId, sender })} returning ${sql.unsafe(columns)}`;
    return row;
  });
  if (!saved) return { ok: false, problems: { form: `You have sent several requests in the last hour. Please call us on ${dealer.sales.shown}.` } };

  later(Promise.all([tellStaff(saved), tellCustomer(saved)]));
  return { ok: true, request: saved };
}

const facts = (r: Request): [string, string | null][] => [
  ["Motorcycle", motorcycleLine(r)],
  ["Registration", r.registration],
  ["Day asked for", dayLine(r)],
  ["Details", r.details],
];

const tellStaff = (r: Request) =>
  mailStaff({
    subject: [kinds[r.kind].name, nameOf(r.motorcycle), r.day && dayName(r.day)].filter(Boolean).join(", "),
    text: [`${r.name} asked for ${kinds[r.kind].asked}.`],
    facts: [["Name", r.name], ["Mobile", shownMobile(r.mobile)], ["Email", r.email], ...facts(r)],
    button: { label: "Open this request", href: link(`/staff/requests/${r.id}`) },
    replyTo: r.email ?? undefined,
  });

const line = (r: Request) => (r.kind === "service" ? dealer.service.shown : dealer.sales.shown);
const hello = (r: Request) => `Hello ${r.name.split(" ")[0]},`;

const tellCustomer = (r: Request) =>
  mailCustomer(r.email, {
    subject: r.kind === "message" ? "We have your message" : `We have your request for ${kinds[r.kind].asked}`,
    text: [hello(r), `Thank you for writing to ${dealer.name}. We will call you on ${shownMobile(r.mobile)} ${r.day ? "to confirm the time" : "with an answer"}. The showroom is open every day from 9 AM to 7 PM.`],
    facts: [["Reference", r.id], ...facts(r), ["Papers to keep ready", canteens.find((c) => c.id === r.kind)?.papers.join("\n") ?? null]],
    after: [`If anything changes, call us on ${line(r)} or reply to this email.`],
  });

/** Sent when staff set a time for a test ride or a service. */
export const tellConfirmed = (r: Request) =>
  mailCustomer(r.email, {
    subject: `Your ${kindName(r.kind)} is confirmed`,
    text: [hello(r), `Your ${kindName(r.kind)} at ${dealer.name} is confirmed.`],
    facts: [["Time", r.booked_for ? moment(r.booked_for) : dayLine(r)], ["Motorcycle", motorcycleLine(r)], ["Registration", r.registration], ["Address", dealer.address.join(", ")], ["Reference", r.id]],
    button: { label: "Get directions", href: map.directions },
    after: [r.kind === "test-ride" ? "Please bring your driving licence and wear shoes." : "Please bring the registration certificate and your service book.", `If you cannot come, call us on ${line(r)}.`],
  });

export const tellCancelled = (r: Request) =>
  mailCustomer(r.email, {
    subject: `Your ${kindName(r.kind)} is cancelled`,
    text: [hello(r), `Your ${kindName(r.kind)} at ${dealer.name} is cancelled. To choose another day, call us on ${line(r)}.`],
    facts: [["Motorcycle", motorcycleLine(r)], ["Day asked for", dayLine(r)], ["Reference", r.id]],
  });

export const tellStaffCancelled = (r: Request) =>
  mailStaff({
    subject: `Cancelled by the customer: ${[kindName(r.kind), nameOf(r.motorcycle), r.day && dayName(r.day)].filter(Boolean).join(", ")}`,
    text: [`${r.name} has cancelled on the website.`],
    facts: [["Mobile", shownMobile(r.mobile)], ["Time", r.booked_for ? moment(r.booked_for) : null], ...facts(r)],
    button: { label: "Open this request", href: link(`/staff/requests/${r.id}`) },
  });
