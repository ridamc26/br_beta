"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { LoaderCircle, LockKeyhole } from "lucide-react";
import { login, type LoginState } from "@/app/actions/admin";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary mt-5 w-full">
      {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <LockKeyhole className="size-4" aria-hidden />}
      Sign in
    </button>
  );
}

export function LoginForm() {
  const [state, action] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-6">
      <label htmlFor="password" className="field-label">Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required className="field" aria-invalid={state.error ? true : undefined} aria-describedby={state.error ? "login-err" : undefined} />
      {state.error && <p id="login-err" role="alert" className="field-error">{state.error}</p>}
      <Submit />
    </form>
  );
}
