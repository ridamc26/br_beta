import { z } from "zod";
import { modelNames } from "./models";

export const kinds = {
  test_ride: "Test ride",
  service: "Service booking",
  price: "On-road price",
  finance: "Finance",
  exchange: "Exchange",
  insurance: "Insurance",
  accessories: "Accessories & gear",
  parts: "Genuine parts",
  warranty: "Extended warranty",
  general: "General enquiry",
} as const;
export type Kind = keyof typeof kinds;

export const topicKinds = ["price", "finance", "exchange", "insurance", "accessories", "parts", "warranty", "general"] as const;

export const serviceTypes = [
  "Periodic / scheduled service",
  "Repair or problem check",
  "Accident / insurance repair",
  "Warranty work",
  "Accessory fitment",
  "Other",
] as const;

export const timeSlots = ["Morning (9 to 12)", "Afternoon (12 to 4)", "Evening (4 to 7)"] as const;

/** Which phone line handles a kind of enquiry. */
export function lineFor(kind: Kind): "sales" | "service" {
  return kind === "service" || kind === "parts" || kind === "warranty" ? "service" : "sales";
}

// ---------- helpers ----------
const text = (max: number) =>
  z.string().trim().max(max, `Please keep this under ${max} characters`);

const optionalText = (max: number) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), text(max).optional());

export function normalisePhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}

/** Today's date in India (YYYY-MM-DD), independent of the server's time zone. */
export function todayIST(offsetDays = 0) {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000 + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
}

export const indianMobile = z
  .string()
  .transform(normalisePhone)
  .refine((v) => /^[6-9]\d{9}$/.test(v), "Enter a valid 10-digit Indian mobile number");

const email = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : typeof v === "string" ? v.trim() : v),
  z
    .string()
    .max(160)
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Enter a valid email address")
    .optional(),
);

const dateOk = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= todayIST() && v <= todayIST(90);
const dateMsg = "Choose a date between today and the next 90 days";
const blankToUndef = (v: unknown) => (typeof v === "string" && v === "" ? undefined : v);

const futureDate = (required: boolean) =>
  required
    ? z.preprocess(blankToUndef, z.string({ error: "Choose a date" }).refine(dateOk, dateMsg))
    : z.preprocess(blankToUndef, z.string().refine(dateOk, dateMsg).optional());

const model = (required: boolean) =>
  required
    ? z.string({ error: "Choose a motorcycle" }).refine((v) => (modelNames as string[]).includes(v) || v === "Not sure yet", "Choose a motorcycle")
    : z.preprocess(
        (v) => (v === "" ? undefined : v),
        z.string().refine((v) => (modelNames as string[]).includes(v) || v === "Not sure yet" || v === "Other / older model").optional(),
      );

const consent = z.literal("yes", { error: "Please agree so we can contact you" });

export const registration = z
  .string()
  .trim()
  .toUpperCase()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .refine((v) => /^[A-Z]{2}\d{1,2}[A-Z]{0,3}\d{1,4}$/.test(v) || /^\d{2}BH\d{4}[A-Z]{1,2}$/.test(v), "Enter the registration number, e.g. WB54AB1234");

const base = {
  name: text(80).min(2, "Please enter your name"),
  phone: indianMobile,
  email,
  consent,
  message: optionalText(1000),
};

export const testRideSchema = z.object({
  ...base,
  model: model(true),
  preferred_date: futureDate(false),
  preferred_time: z.preprocess((v) => (v === "" ? undefined : v), z.enum(timeSlots).optional()),
});

export const serviceSchema = z.object({
  ...base,
  model: z.string({ error: "Choose your motorcycle" }).refine((v) => (modelNames as string[]).includes(v) || v === "Other / older model", "Choose your motorcycle"),
  reg_number: registration,
  service_type: z.enum(serviceTypes, { error: "Choose the type of service" }),
  preferred_date: futureDate(true),
  preferred_time: z.preprocess((v) => (v === "" ? undefined : v), z.enum(timeSlots).optional()),
});

export const generalSchema = z.object({
  ...base,
  kind: z.enum(topicKinds, { error: "Choose what you'd like help with" }),
  model: model(false),
});

export type FieldErrors = Partial<Record<string, string>>;

export type FormState = {
  status: "idle" | "ok" | "error";
  message?: string;
  fieldErrors?: FieldErrors;
  ref?: string;
  tracked?: boolean; // saved to a signed-in customer's account
  whatsapp?: string;
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };
