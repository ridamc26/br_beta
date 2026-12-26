// Reads and checks what people type into forms.

export type Problems = Record<string, string>;

export const text = (form: FormData, name: string, max = 200) => {
  const v = form.get(name);
  return typeof v === "string" ? v.normalize("NFKC").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max) : "";
};

export function name(form: FormData, problems: Problems) {
  const v = text(form, "name", 80).replace(/\s+/g, " ");
  if (v.length < 2) problems.name = "Please enter your name.";
  return v;
}

/** Ten digits, whatever spaces, dashes or +91 were typed around them. */
export function mobile(form: FormData, problems: Problems) {
  const digits = text(form, "mobile", 30).replace(/\D/g, "").replace(/^(?:0091|91|0)(?=\d{10}$)/, "");
  if (!/^[6-9]\d{9}$/.test(digits)) problems.mobile = "Please enter a 10-digit Indian mobile number.";
  return digits;
}

export function email(form: FormData, problems: Problems, needed = false) {
  const v = text(form, "email", 200).toLowerCase();
  if (!v && !needed) return null;
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(v)) problems.email = "Please check this email address.";
  return v;
}

export function newPassword(form: FormData, problems: Problems, field = "password") {
  const v = form.get(field);
  const p = typeof v === "string" ? v : "";
  if (p.length < 8) problems[field] = "Use at least 8 characters.";
  else if (p.length > 200) problems[field] = "This password is too long.";
  else if (/^(.)\1+$/.test(p) || ["password", "12345678", "123456789", "1234567890", "royalenfield"].includes(p.toLowerCase())) problems[field] = "This password is too easy to guess.";
  return p;
}

/** "wb54ab1234" becomes "WB 54 AB 1234". */
export function registration(form: FormData) {
  const v = text(form, "registration", 20).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = v.match(/^([A-Z]{2})(\d{1,2})([A-Z]{0,3})(\d{1,4})$/);
  return m ? m.slice(1).filter(Boolean).join(" ") : v || null;
}

export const shownMobile = (digits: string) => (digits.length === 10 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits);
