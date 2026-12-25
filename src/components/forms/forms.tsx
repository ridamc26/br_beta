"use client";

import { useActionState, useState } from "react";
import { submitGeneral, submitService, submitTestRide } from "@/app/actions/enquiry";
import { initialFormState, kinds, serviceTypes, timeSlots, topicKinds, type Kind } from "@/lib/enquiry";
import { modelNames } from "@/lib/models";
import { DateField, FormShell, PhoneField, SelectField, TextArea, TextField } from "./fields";

/** Known details of a signed-in customer. */
export type Me = { name: string; phone: string; email: string };

const modelOptions = [...modelNames, "Not sure yet"];

export function TestRideForm({ defaultModel, me }: { defaultModel?: string; me?: Me }) {
  const [state, action] = useActionState(submitTestRide, initialFormState);
  return (
    <FormShell
      action={action}
      state={state}
      line="sales"
      submitLabel="Request test ride"
      successTitle="Test ride requested"
      successBody="Our sales team will call you to confirm a time. Bring your driving licence on the day."
      fallbackText={`Hi Birbhum Riders, I'd like to book a test ride${defaultModel ? ` of the ${defaultModel}` : ""}.`}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label="Full name" required autoComplete="name" defaultValue={me?.name} state={state} />
        <PhoneField state={state} defaultValue={me?.phone} />
        <SelectField name="model" label="Motorcycle" required options={modelOptions} defaultValue={defaultModel} state={state} placeholder="Choose a motorcycle" />
        <TextField name="email" label="Email" type="email" inputMode="email" autoComplete="email" defaultValue={me?.email} state={state} />
        <DateField name="preferred_date" label="Preferred date" state={state} maxDays={60} />
        <SelectField name="preferred_time" label="Preferred time" options={timeSlots} state={state} placeholder="Any time" />
      </div>
      <TextArea name="message" label="Anything we should know?" placeholder="e.g. first bike, comparing two models, need finance" state={state} />
    </FormShell>
  );
}

export function ServiceForm({ me, bikes = [] }: { me?: Me; bikes?: { model: string; reg_number: string }[] }) {
  const [state, action] = useActionState(submitService, initialFormState);
  const [mine, setMine] = useState(0);
  return (
    <FormShell
      action={action}
      state={state}
      line="service"
      submitLabel="Request service slot"
      successTitle="Service request received"
      successBody="Our service team will call to confirm your slot and give you an estimate."
      fallbackText="Hi Birbhum Riders service team, I'd like to book a service for my motorcycle."
    >
      {bikes.length > 1 && (
        <div role="group" aria-label="Your motorcycles" className="flex flex-wrap items-center gap-2">
          {bikes.map((b, i) => (
            <button key={b.reg_number} type="button" aria-pressed={i === mine} onClick={() => setMine(i)} className="min-h-11 rounded-[var(--radius-sign)] border border-ink px-4 text-left font-bold aria-pressed:bg-gold-soft">{b.model}, {b.reg_number}</button>
          ))}
        </div>
      )}
      <div key={mine} className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label="Full name" required autoComplete="name" defaultValue={me?.name} state={state} />
        <PhoneField state={state} defaultValue={me?.phone} />
        <SelectField name="model" label="Your motorcycle" required options={[...modelNames, "Other / older model"]} defaultValue={bikes[mine]?.model} state={state} placeholder="Choose your motorcycle" />
        <TextField name="reg_number" label="Registration number" required placeholder="WB 54 AB 1234" autoComplete="off" defaultValue={bikes[mine]?.reg_number} state={state} />
        <SelectField name="service_type" label="Type of service" required options={serviceTypes} state={state} placeholder="Choose service type" />
        <TextField name="email" label="Email" type="email" inputMode="email" autoComplete="email" defaultValue={me?.email} state={state} />
        <DateField name="preferred_date" label="Preferred date" required state={state} maxDays={45} />
        <SelectField name="preferred_time" label="Drop-off time" options={timeSlots} state={state} placeholder="Any time" />
      </div>
      <TextArea name="message" label="Describe any issues" placeholder="e.g. odometer reading, noises, warning lights, parts to check" state={state} />
    </FormShell>
  );
}

export function EnquiryForm({ defaultKind, defaultModel, me }: { defaultKind?: Kind; defaultModel?: string; me?: Me }) {
  const [state, action] = useActionState(submitGeneral, initialFormState);
  const topics = topicKinds.map((k) => ({ value: k, label: kinds[k] }));
  return (
    <FormShell
      action={action}
      state={state}
      line="sales"
      submitLabel="Send enquiry"
      successTitle="Enquiry sent"
      successBody="We'll get back to you during showroom hours (9 AM to 7 PM, every day)."
      fallbackText={`Hi Birbhum Riders, I have a question${defaultModel ? ` about the ${defaultModel}` : ""}.`}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label="Full name" required autoComplete="name" defaultValue={me?.name} state={state} />
        <PhoneField state={state} defaultValue={me?.phone} />
        <SelectField name="kind" label="I'd like help with" required options={topics} defaultValue={defaultKind} state={state} placeholder="Choose a topic" />
        <SelectField name="model" label="Motorcycle" options={[...modelNames, "Not sure yet", "Other / older model"]} defaultValue={defaultModel} state={state} placeholder="Any / not sure" />
        <TextField name="email" label="Email" type="email" inputMode="email" autoComplete="email" defaultValue={me?.email} state={state} className="sm:col-span-2" />
      </div>
      <TextArea name="message" label="Your question" placeholder="e.g. on-road price with insurance, EMI for 3 years, exchange value of my bike" state={state} />
    </FormShell>
  );
}
