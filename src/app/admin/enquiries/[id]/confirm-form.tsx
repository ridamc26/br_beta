"use client";

import { useActionState } from "react";
import { confirmBooking, type ConfirmState } from "@/app/actions/admin";

export function ConfirmForm({ id, date, hasEmail, confirmed }: { id: string; date: string; hasEmail: boolean; confirmed: boolean }) {
  const [state, action, pending] = useActionState<ConfirmState, FormData>(confirmBooking, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <div className="grid grid-cols-2 gap-3">
        <label className="block"><span className="field-label">Date</span><input type="date" name="date" required defaultValue={date} className="field" /></label>
        <label className="block"><span className="field-label">Time</span><input type="time" name="time" required defaultValue="11:00" className="field" /></label>
      </div>
      <label className="block"><span className="field-label">Message to the customer <span className="font-normal text-muted">(optional)</span></span><textarea name="reply" rows={3} maxLength={500} className="field" placeholder="e.g. Ask for Rahul at the front desk" /></label>
      {state.error && <p role="alert" className="field-error">{state.error}</p>}
      {state.ok && <p role="status" className="font-bold text-ok">{state.ok}</p>}
      <button disabled={pending} className="btn-primary w-full">{pending ? "Confirming" : confirmed ? "Change the booking" : "Confirm booking"}</button>
      <p className="text-sm text-muted">{hasEmail ? "The customer gets an email if email is set up." : "This customer gave no email, so call or WhatsApp them."}</p>
    </form>
  );
}
