"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { Check, LoaderCircle, Mail, Phone } from "lucide-react";
import type { FormState } from "@/lib/enquiry";
import { mailtoLink, site, whatsappLink, type Line } from "@/lib/site";
import { ChatPhoneIcon } from "../whatsapp-icon";

type Common = {
  name: string;
  label: string;
  state: FormState;
  required?: boolean;
  hint?: string;
  className?: string;
};

function useFieldMeta(name: string, state: FormState) {
  const id = useId();
  const error = state.fieldErrors?.[name];
  return { id, error, errorId: `${id}-err`, hintId: `${id}-hint` };
}

function Label({ htmlFor, label, required }: { htmlFor: string; label: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="field-label">
      {label} {required ? null : <span className="font-normal text-muted">(optional)</span>}
    </label>
  );
}

function Meta({ error, errorId, hint, hintId }: { error?: string; errorId: string; hint?: string; hintId: string }) {
  return (
    <>
      {hint && !error && <p id={hintId} className="mt-1.5 text-sm text-muted">{hint}</p>}
      {error && <p id={errorId} className="field-error">{error}</p>}
    </>
  );
}

export function TextField({
  type = "text", autoComplete, placeholder, inputMode, defaultValue, ...p
}: Common & { type?: string; autoComplete?: string; placeholder?: string; inputMode?: "tel" | "email" | "text"; defaultValue?: string }) {
  const { id, error, errorId, hintId } = useFieldMeta(p.name, p.state);
  return (
    <div className={p.className}>
      <Label htmlFor={id} label={p.label} required={p.required} />
      <input
        id={id}
        name={p.name}
        type={type}
        required={p.required}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        defaultValue={p.state.values?.[p.name] ?? defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : p.hint ? hintId : undefined}
        className="field"
      />
      <Meta error={error} errorId={errorId} hint={p.hint} hintId={hintId} />
    </div>
  );
}

export function PhoneField({ state, className, defaultValue }: { state: FormState; className?: string; defaultValue?: string }) {
  const { id, error, errorId, hintId } = useFieldMeta("phone", state);
  return (
    <div className={className}>
      <Label htmlFor={id} label="Mobile number" required />
      <div className="flex">
        <span className="inline-flex items-center rounded-l-[var(--radius-sign)] border-2 border-r-0 border-line bg-mist px-3.5 text-[0.95rem] text-muted">+91</span>
        <input
          id={id}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          required
          placeholder="10-digit mobile"
          maxLength={14}
          defaultValue={state.values?.phone ?? defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hintId}
          className="field rounded-l-none"
        />
      </div>
      <Meta error={error} errorId={errorId} hint="We'll call or WhatsApp you on this number." hintId={hintId} />
    </div>
  );
}

export function SelectField({
  options, placeholder = "Select…", defaultValue, ...p
}: Common & { options: readonly (string | { value: string; label: string })[]; placeholder?: string; defaultValue?: string }) {
  const { id, error, errorId, hintId } = useFieldMeta(p.name, p.state);
  return (
    <div className={p.className}>
      <Label htmlFor={id} label={p.label} required={p.required} />
      <div className="relative">
        <select
          id={id}
          name={p.name}
          required={p.required}
          defaultValue={p.state.values?.[p.name] ?? defaultValue ?? ""}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : p.hint ? hintId : undefined}
          className="field appearance-none pr-10"
        >
          <option value="" disabled={p.required}>{placeholder}</option>
          {options.map((o) =>
            typeof o === "string" ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>,
          )}
        </select>
        <svg className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" viewBox="0 0 20 20" fill="currentColor" aria-hidden><path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" /></svg>
      </div>
      <Meta error={error} errorId={errorId} hint={p.hint} hintId={hintId} />
    </div>
  );
}

export function DateField({ ...p }: Common & { maxDays?: number }) {
  const { id, error, errorId, hintId } = useFieldMeta(p.name, p.state);
  // Set the allowed range when the picker is used (today → maxDays ahead, India time).
  const setBounds = (el: HTMLInputElement) => {
    const ist = (days: number) => new Date(Date.now() + 5.5 * 3600e3 + days * 864e5).toISOString().slice(0, 10);
    el.min = ist(0);
    el.max = ist(p.maxDays ?? 90);
  };
  return (
    <div className={p.className}>
      <Label htmlFor={id} label={p.label} required={p.required} />
      <input
        id={id}
        name={p.name}
        type="date"
        required={p.required}
        onFocus={(e) => setBounds(e.currentTarget)}
        onPointerDown={(e) => setBounds(e.currentTarget)}
        defaultValue={p.state.values?.[p.name]}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : p.hint ? hintId : undefined}
        className="field"
      />
      <Meta error={error} errorId={errorId} hint={p.hint} hintId={hintId} />
    </div>
  );
}

export function TextArea({ placeholder, ...p }: Common & { placeholder?: string }) {
  const { id, error, errorId, hintId } = useFieldMeta(p.name, p.state);
  return (
    <div className={p.className}>
      <Label htmlFor={id} label={p.label} required={p.required} />
      <textarea
        id={id}
        name={p.name}
        rows={4}
        maxLength={1000}
        placeholder={placeholder}
        defaultValue={p.state.values?.[p.name]}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="field resize-y"
      />
      <Meta error={error} errorId={errorId} hint={p.hint} hintId={hintId} />
    </div>
  );
}

function SubmitButton({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full sm:w-auto sm:min-w-56">
      {pending ? <><LoaderCircle className="size-4 animate-spin" aria-hidden /> Sending</> : children}
    </button>
  );
}

/** Shared wrapper: spam traps, consent, error banner, success screen and contact fallbacks. */
export function FormShell({
  action, state, submitLabel, line, children, successTitle, successBody, fallbackText,
}: {
  action: (fd: FormData) => void;
  state: FormState;
  submitLabel: string;
  line: Line;
  children: ReactNode;
  successTitle: string;
  successBody: string;
  fallbackText: string;
}) {
  const consentId = useId();
  // Time the form was shown; copied into a hidden field on submit (bots submit instantly).
  const shownAt = useRef(0);
  useEffect(() => { shownAt.current = Date.now(); }, []);

  if (state.status === "ok") {
    return (
      <div role="status" aria-live="polite" className="border-l-4 border-ok bg-ok/8 p-6 sm:p-8">
        <div className="flex size-12 items-center justify-center rounded-full bg-ok text-white"><Check className="size-6" aria-hidden /></div>
        <h3 className="mt-5 h-display text-4xl">{successTitle}</h3>
        <p className="mt-2 text-lg">Reference <span className="font-semibold text-ink">#{state.ref}</span>. {successBody}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {state.whatsapp && (
            <a href={state.whatsapp} target="_blank" rel="noopener" className="btn-wa">
              <ChatPhoneIcon className="size-5" /> Also send on WhatsApp
            </a>
          )}
          {state.tracked ? <Link href="/account" className="btn-ghost">Follow it in your account</Link> : <Link href="/account/signup" className="btn-ghost">Create an account to follow it</Link>}
        </div>
      </div>
    );
  }

  const consentError = state.fieldErrors?.consent;

  return (
    <form
      action={(fd: FormData) => {
        fd.set("t", String(shownAt.current));
        action(fd);
      }}
      noValidate
      className="space-y-6"
    >
      {state.status === "error" && state.message && (
        <div role="alert" className="border-l-4 border-earth bg-earth/8 px-4 py-3 font-semibold text-earth">
          {state.message}
        </div>
      )}

      {/* spam traps */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        <label>Company <input type="text" name="company" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
      </div>

      {children}

      <div>
        <label htmlFor={consentId} className="flex cursor-pointer items-start gap-3 ">
          <input
            id={consentId}
            type="checkbox"
            name="consent"
            value="yes"
            required
            defaultChecked={state.values?.consent === "yes"}
            aria-invalid={consentError ? true : undefined}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-ink"
          />
          <span>
            I agree that {site.name} may contact me by call, SMS, WhatsApp or email about this request. My details are used only for this and are never sold. See the{" "}
            <Link href="/privacy" className="link">privacy policy</Link>.
          </span>
        </label>
        {consentError && <p className="field-error">{consentError}</p>}
      </div>

      <div className="flex flex-col gap-5 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <SubmitButton>{submitLabel}</SubmitButton>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
          <span>or</span>
          <a href={whatsappLink(line, fallbackText)} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 hover:text-ink">
            <ChatPhoneIcon className="size-4 text-[#0f7a43]" /> WhatsApp
          </a>
          <a href={`tel:${site.phones[line].tel}`} className="inline-flex items-center gap-1.5 hover:text-ink">
            <Phone className="size-4 text-ink" aria-hidden /> Call
          </a>
          <a href={mailtoLink(`Website enquiry: ${line}`, fallbackText)} className="inline-flex items-center gap-1.5 hover:text-ink">
            <Mail className="size-4 text-ink" aria-hidden /> Email
          </a>
        </div>
      </div>
    </form>
  );
}

/** Holds the space while a form loads with the visitor's details. */
export function FormSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => <div key={i}><div className="mb-2 h-5 w-28 bg-mist" /><div className="h-12 rounded-[var(--radius-sign)] bg-mist" /></div>)}
      <div className="h-28 rounded-[var(--radius-sign)] bg-mist sm:col-span-2" />
    </div>
  );
}
