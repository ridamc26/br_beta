"use client";

import Link from "next/link";
import { useId, useState, type CSSProperties } from "react";
import { emi, rupees } from "@/lib/format";

function Slider({ label, value, min, max, step, show, onChange }: { label: string; value: number; min: number; max: number; step: number; show: string; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4"><label htmlFor={id} className="font-bold">{label}</label><output htmlFor={id} className="font-display text-xl font-semibold tabular-nums">{show}</output></div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(e) => onChange(Number(e.target.value))} className="slider mt-1" style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as CSSProperties} />
    </div>
  );
}

export type EmiBike = { slug: string; name: string; price: number };

/** Works out a monthly instalment. The rate is the visitor's to set; lenders decide the real one. */
export function EmiCalculator({ bikes, fixed }: { bikes: EmiBike[]; fixed?: string }) {
  const [slug, setSlug] = useState(fixed ?? bikes[0].slug);
  const bike = bikes.find((b) => b.slug === slug) ?? bikes[0];
  const [share, setShare] = useState(20);
  const [months, setMonths] = useState(36);
  const [rate, setRate] = useState(11);
  const selectId = useId();
  const down = Math.round((bike.price * share) / 100 / 500) * 500;
  const loan = bike.price - down;
  const monthly = emi(loan, rate, months);
  const interest = monthly * months - loan;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
      <div className="space-y-6">
        {!fixed && (
          <div>
            <label htmlFor={selectId} className="field-label">Motorcycle</label>
            <select id={selectId} className="field" value={slug} onChange={(e) => setSlug(e.target.value)}>
              {bikes.map((b) => <option key={b.slug} value={b.slug}>{b.name}, from {rupees(b.price)}</option>)}
            </select>
          </div>
        )}
        <Slider label="Down payment" value={share} min={5} max={80} step={5} show={rupees(down)} onChange={setShare} />
        <Slider label="Pay over" value={months} min={12} max={60} step={6} show={`${months} months`} onChange={setMonths} />
        <Slider label="Interest rate, a year" value={rate} min={7} max={20} step={0.25} show={`${rate}%`} onChange={setRate} />
      </div>
      <div className="flex flex-col on-dark bg-enamel p-6 text-white sm:p-9">
        <p className="text-white/85">You pay about</p>
        <p className="h-display mt-1 text-[clamp(2.9rem,5.4vw,4.4rem)] tabular-nums text-gold-light" aria-live="polite">{rupees(monthly)}</p>
        <p className="mt-2 font-bold">a month for {months} months</p>
        <dl className="mt-5 border-t border-white/25 text-[0.98rem] [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&>div]:border-b [&>div]:border-white/25 [&>div]:py-2 [&_dd]:font-bold [&_dd]:tabular-nums [&_dt]:text-white/85">
          <div><dt>Loan amount</dt><dd>{rupees(loan)}</dd></div>
          <div><dt>Total interest</dt><dd>{rupees(interest)}</dd></div>
        </dl>
        <Link href={`/contact?topic=finance&model=${bike.slug}`} className="btn-primary mt-6">Ask us about this loan</Link>
        <p className="mt-4 text-sm text-white/85">An estimate on the starting ex-showroom price. Registration, insurance and lender charges are extra, and your lender sets the final rate.</p>
      </div>
    </div>
  );
}
