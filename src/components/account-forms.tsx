"use client";

import Link from "next/link";
import { useActionState, useId, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { addGarageBike, deleteAccount, requestReset, resetPassword, signIn, signUp, updateDetails, type AccountState } from "@/app/actions/account";
import { modelNames } from "@/lib/models";

function Field({ name, label, state, hint, prefix, ...rest }: { name: string; label: string; state: AccountState; hint?: string; prefix?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const error = state.fields?.[name];
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="flex">
        {prefix && <span className="inline-flex items-center rounded-l-[var(--radius-sign)] border-2 border-r-0 border-line bg-mist px-3 text-muted">{prefix}</span>}
        <input id={id} name={name} required aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-h` : undefined}
          {...rest} defaultValue={state.values?.[name] ?? rest.defaultValue} className={`field ${prefix ? "rounded-l-none" : ""}`} />
      </div>
      {(error || hint) && <p id={`${id}-h`} className={error ? "field-error" : "mt-1.5 text-sm text-muted"}>{error ?? hint}</p>}
    </div>
  );
}

function Submit({ children, className = "btn-primary" }: { children: ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button disabled={pending} className={className}>{pending ? "One moment" : children}</button>;
}

function Message({ state }: { state: AccountState }) {
  if (state.error) return <p role="alert" className="border-l-4 border-earth bg-earth/8 px-4 py-3 font-semibold text-earth">{state.error}</p>;
  if (state.ok) return <p role="status" className="border-l-4 border-ok bg-ok/8 px-4 py-3 font-semibold text-ok">{state.ok}</p>;
  return null;
}

export function SignInForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signIn, {});
  return (
    <form action={action} className="space-y-5">
      <Message state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <Field name="email" label="Email" type="email" autoComplete="email" state={state} />
      <Field name="password" label="Password" type="password" autoComplete="current-password" state={state} />
      <div className="flex flex-wrap items-center gap-6"><Submit>Sign in</Submit><Link className="link" href="/account/forgot">Forgot your password?</Link></div>
    </form>
  );
}

export function SignUpForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signUp, {});
  const consent = useId();
  return (
    <form action={action} className="space-y-5">
      <Message state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="absolute -left-[9999px]" aria-hidden><label>Company <input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      <Field name="name" label="Full name" autoComplete="name" state={state} />
      <Field name="email" label="Email" type="email" autoComplete="email" state={state} />
      <Field name="phone" label="Mobile number" type="tel" inputMode="tel" autoComplete="tel-national" prefix="+91" maxLength={14} state={state} />
      <Field name="password" label="Password" type="password" autoComplete="new-password" minLength={10} hint="At least 10 characters" state={state} />
      <div>
        <label htmlFor={consent} className="flex cursor-pointer items-start gap-3">
          <input id={consent} type="checkbox" name="consent" value="yes" required className="mt-1 size-5 shrink-0 accent-ink" />
          <span>I agree that Birbhum Riders may store these details for my account and bookings, as the <Link className="link" href="/privacy">privacy policy</Link> explains.</span>
        </label>
        {state.fields?.consent && <p className="field-error">{state.fields.consent}</p>}
      </div>
      <Submit>Create account</Submit>
    </form>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState(requestReset, {});
  return (
    <form action={action} className="space-y-5">
      <Message state={state} />
      {!state.ok && <><Field name="email" label="Email" type="email" autoComplete="email" state={state} /><Submit>Send a reset link</Submit></>}
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPassword, {});
  return (
    <form action={action} className="space-y-5">
      <Message state={state} />
      <input type="hidden" name="token" value={token} />
      <Field name="password" label="New password" type="password" autoComplete="new-password" minLength={10} hint="At least 10 characters" state={state} />
      <Submit>Save new password</Submit>
    </form>
  );
}

export function DetailsForm({ name, phone }: { name: string; phone: string }) {
  const [state, action] = useActionState(updateDetails, {});
  return (
    <form action={action} className="space-y-4">
      <Message state={state} />
      <Field name="name" label="Full name" autoComplete="name" defaultValue={name} state={state} />
      <Field name="phone" label="Mobile number" type="tel" autoComplete="tel-national" prefix="+91" defaultValue={phone} state={state} />
      <Submit className="btn-ghost">Save details</Submit>
    </form>
  );
}

export function GarageForm() {
  const [state, action] = useActionState(addGarageBike, {});
  const id = useId();
  return (
    <form action={action} className="space-y-4">
      <Message state={state} />
      <div>
        <label htmlFor={id} className="field-label">Motorcycle</label>
        <select id={id} name="model" required defaultValue={state.values?.model ?? ""} className="field">
          <option value="" disabled>Choose your motorcycle</option>
          {[...modelNames, "Other / older model"].map((m) => <option key={m}>{m}</option>)}
        </select>
        {state.fields?.model && <p className="field-error">{state.fields.model}</p>}
      </div>
      <Field name="reg_number" label="Registration number" placeholder="WB 54 AB 1234" autoComplete="off" state={state} />
      <Submit className="btn-ghost">Add motorcycle</Submit>
    </form>
  );
}

export function DeleteForm() {
  const [state, action] = useActionState(deleteAccount, {});
  return (
    <form action={action} className="mt-4 space-y-4">
      <p>This removes your details, saved motorcycles and sign-in for good. Requests you already sent stay with the showroom, as the <Link className="link" href="/privacy">privacy policy</Link> explains.</p>
      <Message state={state} />
      <Field name="password" label="Your password" type="password" autoComplete="current-password" state={state} />
      <Submit className="btn border-2 border-earth text-earth hover:bg-earth hover:text-white">Delete my account</Submit>
    </form>
  );
}
