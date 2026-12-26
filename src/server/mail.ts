import { dealer, siteUrl } from "../lib/dealer";

/** Customers can only be emailed once the dealership's own domain is set up in Resend. */
export const canEmailCustomers = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

interface Mail {
  to: string | string[];
  subject: string;
  /** Paragraphs of plain text. */
  text: string[];
  facts?: [string, string | null | undefined][];
  button?: { label: string; href: string };
  after?: string[];
  replyTo?: string;
}

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function html({ text, facts = [], button, after = [] }: Mail) {
  const p = (t: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.55">${escape(t).replaceAll("\n", "<br>")}</p>`;
  const rows = facts
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:9px 16px 9px 0;border-top:1px solid #dadedf;color:#525b60;font-size:15px;vertical-align:top;white-space:nowrap">${escape(k)}</td><td style="padding:9px 0;border-top:1px solid #dadedf;font-size:15px;font-weight:600">${escape(v!).replaceAll("\n", "<br>")}</td></tr>`)
    .join("");
  return `<!doctype html><html lang="en"><body style="margin:0;background:#eef1f1;padding:24px 12px;font-family:Archivo,Arial,Helvetica,sans-serif;color:#14181b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff">
<tr><td style="background:#0f4245;padding:22px 28px;color:#ffffff"><div style="font-size:21px;font-weight:700">${dealer.name}</div><div style="font-size:14px;margin-top:2px">Royal Enfield, Suri</div></td></tr>
<tr><td style="padding:28px 28px 12px">
${text.map(p).join("\n")}
${rows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;border-bottom:1px solid #dadedf">${rows}</table>` : ""}
${button ? `<p style="margin:4px 0 24px"><a href="${escape(button.href)}" style="display:inline-block;background:#0f4245;color:#ffffff;text-decoration:none;font-weight:600;font-size:16px;padding:13px 20px;border-radius:5px">${escape(button.label)}</a></p>` : ""}
${after.map(p).join("\n")}
</td></tr>
<tr><td style="padding:18px 28px 26px;border-top:1px solid #dadedf;color:#525b60;font-size:14px;line-height:1.55">${dealer.address.map(escape).join(", ")}<br>${dealer.hours}. Sales ${dealer.sales.shown}, service ${dealer.service.shown}.</td></tr>
</table></td></tr></table></body></html>`;
}

const plain = ({ text, facts = [], button, after = [] }: Mail) =>
  [...text, facts.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n"), button ? `${button.label}: ${button.href}` : "", ...after, `${dealer.name}\n${dealer.address.join(", ")}\n${dealer.hours}\nSales ${dealer.sales.shown}, service ${dealer.service.shown}`]
    .filter(Boolean)
    .join("\n\n");

async function send(mail: Mail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || `${dealer.name} <onboarding@resend.dev>`,
      to: mail.to,
      subject: mail.subject,
      html: html(mail),
      text: plain(mail),
      reply_to: mail.replyTo,
    }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!r.ok) throw new Error(`Resend answered ${r.status}: ${(await r.text()).slice(0, 300)}`);
}

/** To the showroom's own inbox. */
export async function mailStaff(mail: Omit<Mail, "to">) {
  const to = (process.env.NOTIFY_EMAIL ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  if (to.length) await send({ ...mail, to });
}

/** To a customer, if customer emails are switched on. */
export async function mailCustomer(to: string | null | undefined, mail: Omit<Mail, "to">) {
  if (to && canEmailCustomers()) await send({ replyTo: dealer.email, ...mail, to });
}

export const link = (path: string) => `${siteUrl}${path}`;
