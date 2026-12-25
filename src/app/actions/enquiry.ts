"use server";

import { after } from "next/server";
import type { z } from "zod";
import { db, ensureSchema } from "@/lib/db";
import {
  generalSchema,
  kinds,
  lineFor,
  serviceSchema,
  testRideSchema,
  type FieldErrors,
  type FormState,
  type Kind,
} from "@/lib/enquiry";
import { currentCustomer } from "@/lib/account";
import { mailReceived, mailShowroom, type EnquiryMail } from "@/lib/email";
import { ipHash } from "@/lib/security";
import { whatsappLink } from "@/lib/site";

const MAX_PER_WINDOW = 5; // enquiries per visitor
const WINDOW_MINUTES = 15;

function values(fd: FormData) {
  const v: Record<string, string> = {};
  for (const [k, val] of fd.entries()) if (typeof val === "string" && !k.startsWith("$")) v[k] = val;
  delete v.company;
  delete v.t;
  return v;
}

function toFieldErrors(err: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of err.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

function waText(kind: Kind, d: Record<string, string | undefined>, ref: string) {
  const lines = [
    `Hi Birbhum Riders, I just sent a ${kinds[kind].toLowerCase()} request on your website (ref #${ref}).`,
    `Name: ${d.name}`,
    d.model ? `Motorcycle: ${d.model}` : "",
    d.reg_number ? `Registration: ${d.reg_number}` : "",
    d.service_type ? `Service: ${d.service_type}` : "",
    d.preferred_date ? `Preferred date: ${d.preferred_date}${d.preferred_time ? `, ${d.preferred_time}` : ""}` : "",
  ];
  return lines.filter(Boolean).join("\n");
}

async function submit(kind: Kind | "topic", fd: FormData): Promise<FormState> {
  const raw = values(fd);

  // Spam traps: a hidden field humans never fill, and a minimum time on the form.
  const started = Number(fd.get("t"));
  if (String(fd.get("company") ?? "") !== "" || !started || Date.now() - started < 2500) {
    return { status: "error", message: "Something went wrong. Please try again in a moment.", values: raw };
  }

  const schema = kind === "test_ride" ? testRideSchema : kind === "service" ? serviceSchema : generalSchema;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: toFieldErrors(parsed.error),
      values: raw,
    };
  }
  const d = parsed.data as Record<string, string | undefined>;
  const finalKind: Kind = kind === "topic" ? (d.kind as Kind) : kind;

  try {
    await ensureSchema();
    const sql = db();
    const ip = await ipHash();

    const [{ n }] = await sql<{ n: number }[]>`
      select count(*)::int as n from enquiries
      where ip_hash = ${ip} and created_at > now() - make_interval(mins => ${WINDOW_MINUTES})`;
    if (n >= MAX_PER_WINDOW) {
      return {
        status: "error",
        message: "We've received several requests from you already. We'll be in touch shortly, or you can call us directly.",
        values: raw,
      };
    }

    const customer = await currentCustomer();
    const [row] = await sql<{ id: string }[]>`
      insert into enquiries
        (kind, name, phone, email, model, preferred_date, preferred_time, reg_number, service_type, message, consent_at, ip_hash, customer_id)
      values
        (${finalKind}, ${d.name!}, ${d.phone!}, ${d.email ?? null}, ${d.model ?? null},
         ${d.preferred_date ?? null}, ${d.preferred_time ?? null}, ${d.reg_number ?? null},
         ${d.service_type ?? null}, ${d.message ?? null}, now(), ${ip}, ${customer?.id ?? null})
      returning id`;
    const ref = String(row.id);

    const mail: EnquiryMail = { ...(d as { name: string; phone: string }), id: ref, kind: finalKind };
    after(() => Promise.all([mailShowroom(mail), mailReceived(mail)]));

    return {
      status: "ok",
      ref,
      tracked: customer !== null,
      whatsapp: whatsappLink(lineFor(finalKind), waText(finalKind, d, ref)),
    };
  } catch (e) {
    console.error("Enquiry save failed", e);
    return {
      status: "error",
      message: "We couldn't save your request just now. Please use the WhatsApp or call buttons below and we'll help you straight away.",
      values: raw,
    };
  }
}

export async function submitTestRide(_: FormState, fd: FormData) {
  return submit("test_ride", fd);
}
export async function submitService(_: FormState, fd: FormData) {
  return submit("service", fd);
}
export async function submitGeneral(_: FormState, fd: FormData) {
  return submit("topic", fd);
}
