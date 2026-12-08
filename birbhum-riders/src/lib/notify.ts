import "server-only";
import { kinds, type Kind } from "./enquiry";
import { site } from "./site";

type Payload = {
  id: string;
  kind: Kind;
  name: string;
  phone: string;
  email?: string;
  model?: string;
  preferred_date?: string;
  preferred_time?: string;
  reg_number?: string;
  service_type?: string;
  message?: string;
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * Emails the showroom about a new enquiry through Resend (https://resend.com).
 * Optional: if RESEND_API_KEY or NOTIFY_EMAIL is missing, nothing is sent and the
 * enquiry is still saved and visible in the staff dashboard.
 */
export async function notifyShowroom(p: Payload) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!key || !to) return { sent: false, reason: "not-configured" as const };

  const rows: [string, string | undefined][] = [
    ["Type", kinds[p.kind]],
    ["Name", p.name],
    ["Mobile", `+91 ${p.phone}`],
    ["Email", p.email],
    ["Motorcycle", p.model],
    ["Service type", p.service_type],
    ["Registration", p.reg_number],
    ["Preferred date", p.preferred_date],
    ["Preferred time", p.preferred_time],
    ["Message", p.message],
  ];
  const table = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#666;vertical-align:top">${k}</td><td style="padding:6px 0;font-weight:600">${esc(v!)}</td></tr>`)
    .join("");
  const dash = `${site.url}/admin`;
  const html = `
    <div style="font-family:Arial,sans-serif;font-size:15px;color:#111">
      <h2 style="margin:0 0 4px">New ${esc(kinds[p.kind].toLowerCase())} enquiry · #${p.id}</h2>
      <p style="margin:0 0 16px;color:#666">From the ${esc(site.name)} website</p>
      <table style="border-collapse:collapse">${table}</table>
      <p style="margin:20px 0 0"><a href="https://wa.me/91${p.phone}" style="color:#c8231a">Reply on WhatsApp</a> · <a href="tel:+91${p.phone}" style="color:#c8231a">Call</a> · <a href="${dash}" style="color:#c8231a">Open dashboard</a></p>
    </div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || `${site.name} Website <onboarding@resend.dev>`,
        to: to.split(",").map((s) => s.trim()).filter(Boolean),
        subject: `New ${kinds[p.kind]} enquiry #${p.id}: ${p.name}${p.model ? ` · ${p.model}` : ""}`,
        html,
        ...(p.email ? { reply_to: p.email } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("Resend error", res.status, await res.text().catch(() => ""));
      return { sent: false, reason: "provider-error" as const };
    }
    return { sent: true as const };
  } catch (e) {
    console.error("Resend request failed", e);
    return { sent: false, reason: "network" as const };
  }
}
