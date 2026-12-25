import "server-only";
import { kinds, type Kind } from "./enquiry";
import { site } from "./site";

/**
 * Automatic emails through Resend (https://resend.com).
 *
 *  RESEND_API_KEY  needed for any email
 *  NOTIFY_EMAIL    showroom inbox(es) that receive new enquiries
 *  EMAIL_FROM      sender on a domain verified in Resend, for example
 *                  "Birbhum Riders <hello@birbhumriders.com>". Resend only
 *                  delivers to customers once this domain is verified, so
 *                  customer emails stay off until EMAIL_FROM is set.
 */
export const customerEmailReady = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Row = [string, string | null | undefined];
type Mail = {
  title: string;
  paragraphs: string[]; // plain text, escaped here
  rows?: Row[];
  button?: { label: string; href: string };
  footer?: string;
};

function layout(m: Mail) {
  const font = "font-family:Arial,Helvetica,sans-serif";
  const p = (t: string) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#1c1613">${esc(t)}</p>`;
  const rows = (m.rows ?? []).filter(([, v]) => v);
  const table = rows.length
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:6px 0 20px">${rows
        .map(([k, v]) => `<tr><td style="padding:9px 14px 9px 0;border-top:1px solid #d3d8db;color:#57504b;font-size:15px;vertical-align:top;width:38%">${esc(k)}</td><td style="padding:9px 0;border-top:1px solid #d3d8db;font-size:15px;font-weight:bold;color:#1c1613">${esc(v!)}</td></tr>`)
        .join("")}</table>`
    : "";
  const button = m.button
    ? `<p style="margin:8px 0 22px"><a href="${esc(m.button.href)}" style="display:inline-block;background:#7a141b;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:13px 22px;border-radius:3px">${esc(m.button.label)}</a></p>`
    : "";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(m.title)}</title></head>
<body style="margin:0;padding:24px 12px;background:#edf1f3;${font}">
<table role="presentation" align="center" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#ffffff;border-radius:3px;overflow:hidden">
<tr><td style="background:#7a141b;border-bottom:4px double #c2933a;padding:24px 32px 20px;color:#ffffff;font-family:Rockwell,Georgia,serif;font-size:22px;font-weight:bold">${esc(site.name)}</td></tr>
<tr><td style="padding:28px 32px 10px"><h1 style="margin:0 0 16px;font-size:25px;line-height:1.2;color:#1c1613">${esc(m.title)}</h1>${m.paragraphs.map(p).join("")}${table}${button}</td></tr>
<tr><td style="padding:18px 32px 28px;border-top:1px solid #d3d8db;font-size:13px;line-height:1.6;color:#57504b">${m.footer ? esc(m.footer) + "<br><br>" : ""}${esc(site.name)}, ${esc(site.address.full)}<br>Sales ${esc(site.phones.sales.display)}, service ${esc(site.phones.service.display)}. ${esc(site.hours.label)}.</td></tr>
</table></body></html>`;
  const text = [
    m.title, "", ...m.paragraphs, "", ...rows.map(([k, v]) => `${k}: ${v}`),
    m.button ? `\n${m.button.label}: ${m.button.href}` : "", m.footer ?? "",
    `\n${site.name}, ${site.address.full}\nSales ${site.phones.sales.display}, service ${site.phones.service.display}`,
  ].join("\n");
  return { html, text };
}

async function send(to: string[], subject: string, mail: Mail, opts: { replyTo?: string; key: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key || to.length === 0) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": opts.key },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || `${site.name} website <onboarding@resend.dev>`,
        to,
        subject: subject.replace(/[\r\n]+/g, " "),
        ...layout(mail),
        reply_to: opts.replyTo ?? site.email,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("Resend refused an email", res.status, await res.text().catch(() => ""));
      return false;
    }
    return true;
  } catch (e) {
    console.error("Resend could not be reached", e);
    return false;
  }
}

const niceDate = (d?: string | null) =>
  d ? new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(`${d}T00:00:00+05:30`)) : undefined;

export type EnquiryMail = {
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

const detailRows = (e: EnquiryMail): Row[] => [
  ["Motorcycle", e.model],
  ["Registration", e.reg_number],
  ["Service", e.service_type],
  ["Preferred date", niceDate(e.preferred_date)],
  ["Preferred time", e.preferred_time],
  ["Your message", e.message],
];

/** To the showroom: a new enquiry has arrived. */
export function mailShowroom(e: EnquiryMail) {
  const to = (process.env.NOTIFY_EMAIL ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return send(
    to,
    `${kinds[e.kind]} #${e.id}: ${e.name}${e.model ? `, ${e.model}` : ""}`,
    {
      title: `New enquiry: ${kinds[e.kind].toLowerCase()}`,
      paragraphs: [`${e.name} sent this from the website. Call or WhatsApp +91 ${e.phone}.`],
      rows: [["Name", e.name], ["Mobile", `+91 ${e.phone}`], ["Email", e.email], ...detailRows(e).map(([k, v]) => [k === "Your message" ? "Message" : k, v] as Row)],
      button: { label: "Open in the staff panel", href: `${site.url}/admin/enquiries/${e.id}` },
    },
    { replyTo: e.email, key: `enquiry-${e.id}-showroom` },
  );
}

/** To the customer: we have your request. */
export async function mailReceived(e: EnquiryMail) {
  if (!e.email || !customerEmailReady()) return false;
  const what = e.kind === "test_ride" ? "test ride request" : e.kind === "service" ? "service request" : "enquiry";
  return send(
    [e.email],
    `We have your ${what} (#${e.id})`,
    {
      title: `We have your ${what}`,
      paragraphs: [
        `Hello ${e.name}, thank you. Your reference is #${e.id}.`,
        e.kind === "test_ride" || e.kind === "service"
          ? "Our team will call you to agree a time. The date is not booked until we confirm it."
          : "Our team will get back to you during showroom hours.",
      ],
      rows: detailRows(e),
    },
    { key: `enquiry-${e.id}-received` },
  );
}

/** To the customer: staff confirmed, closed or cancelled the booking. */
export async function mailStatus(e: {
  id: string; name: string; email: string | null; kind: Kind; model: string | null;
  status: "confirmed" | "closed" | "cancelled"; date?: string | null; time?: string | null; reply?: string | null;
}) {
  if (!e.email || !customerEmailReady()) return false;
  const thing = e.kind === "test_ride" ? "test ride" : e.kind === "service" ? "service booking" : "enquiry";
  const title = { confirmed: `Your ${thing} is confirmed`, closed: `Your ${thing} is complete`, cancelled: `Your ${thing} is cancelled` }[e.status];
  const line = {
    confirmed: e.kind === "test_ride" ? "See you at the showroom on NH 60, Suri. Please bring your driving licence." : "See you at the showroom on NH 60, Suri.",
    closed: "Thank you for coming to Birbhum Riders. If anything is not right, reply to this email or call us.",
    cancelled: "If this is a surprise, or you would like another date, reply to this email or call us.",
  }[e.status];
  return send(
    [e.email],
    `${title} (#${e.id})`,
    {
      title,
      paragraphs: [`Hello ${e.name},`, line],
      rows: [["Reference", `#${e.id}`], ["Motorcycle", e.model], ...(e.status === "confirmed" ? ([["Date", niceDate(e.date)], ["Time", e.time]] as Row[]) : []), ["Message from us", e.reply]],
      button: e.status === "confirmed" ? { label: "Get directions", href: site.maps.directions } : undefined,
    },
    { key: `enquiry-${e.id}-${e.status}-${e.date ?? ""}-${e.time ?? ""}-${Date.now()}` },
  );
}

export async function mailWelcome(c: { id: string; name: string; email: string; token: string }) {
  if (!customerEmailReady()) return false;
  return send(
    [c.email],
    "Confirm your email for Birbhum Riders",
    {
      title: `Welcome, ${c.name}`,
      paragraphs: ["Your account is ready. Confirm this email address and we will add any earlier requests you sent with it to your account."],
      button: { label: "Confirm my email", href: `${site.url}/account/verify?token=${c.token}` },
      footer: "The link works for 7 days. If you did not create this account, ignore this email.",
    },
    { key: `verify-${c.token.slice(0, 24)}` },
  );
}

export async function mailReset(c: { name: string; email: string; token: string }) {
  if (!customerEmailReady()) return false;
  return send(
    [c.email],
    "Reset your Birbhum Riders password",
    {
      title: "Choose a new password",
      paragraphs: [`Hello ${c.name}, use this button to choose a new password.`],
      button: { label: "Choose a new password", href: `${site.url}/account/reset?token=${c.token}` },
      footer: "The link works once, for 1 hour. If you did not ask for this, ignore this email and your password stays the same.",
    },
    { key: `reset-${c.token.slice(0, 24)}` },
  );
}
