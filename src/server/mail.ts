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
    .map(([k, v]) => `<tr><td style="padding:9px 16px 9px 0;border-top:1px solid #d8dcdb;color:#566064;font-size:15px;vertical-align:top;white-space:nowrap">${escape(k)}</td><td style="padding:9px 0;border-top:1px solid #d8dcdb;font-size:15px;font-weight:600">${escape(v!).replaceAll("\n", "<br>")}</td></tr>`)
    .join("");
  return `<!doctype html><html lang="en"><body style="margin:0;background:#eff1f0;padding:24px 12px;font-family:Helvetica,Arial,sans-serif;color:#15191b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff">
<tr><td align="center" style="background:#030304;padding:26px 28px 24px;border-bottom:1px solid #ab8850;color:#f2f3f1"><div style="font-family:Baskerville,'Times New Roman',Times,serif;font-size:27px;line-height:1.2">${dealer.name}</div><div style="font-size:14px;margin-top:4px;color:#a9b0b1">Royal Enfield, Suri</div></td></tr>
<tr><td style="padding:32px 28px 12px">
${text.map(p).join("\n")}
${rows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;border-bottom:1px solid #d8dcdb">${rows}</table>` : ""}
${button ? `<p style="margin:4px 0 24px"><a href="${escape(button.href)}" style="display:inline-block;background:#15191b;color:#ffffff;text-decoration:none;font-weight:600;font-size:16px;padding:14px 24px">${escape(button.label)}</a></p>` : ""}
${after.map(p).join("\n")}
</td></tr>
<tr><td style="padding:18px 28px 26px;border-top:1px solid #d8dcdb;color:#566064;font-size:14px;line-height:1.55">${dealer.address.map(escape).join(", ")}<br>${dealer.hours}. Sales ${dealer.sales.shown}, service ${dealer.service.shown}.</td></tr>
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
