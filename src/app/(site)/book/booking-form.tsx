"use client";

import { useActionState } from "react";
import { requestBooking } from "./actions";

const SESSION_TYPES = ["Portrait", "Couples / Engagement", "Wedding", "Family", "Maternity", "Event", "Brand / Commercial", "Other"];

export function BookingForm({ packages }: { packages: { id: string; name: string; price: string }[] }) {
  const [state, action, pending] = useActionState(requestBooking, undefined);

  if (state?.ok) {
    return (
      <div className="border border-stone-200 p-12 text-center fade-in">
        <p className="font-serif text-3xl">Thank you!</p>
        <p className="mt-3 text-stone-600">Your request has been received. I’ll be in touch shortly to confirm the details.</p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-8 sm:grid-cols-2">
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <L label="Your name *">
        <input name="name" required className="field" autoComplete="name" />
      </L>
      <L label="Email *">
        <input name="email" type="email" required className="field" autoComplete="email" />
      </L>
      <L label="Phone">
        <input name="phone" type="tel" className="field" autoComplete="tel" />
      </L>
      <L label="Session type">
        <select name="sessionType" className="field" defaultValue="">
          <option value="">Select…</option>
          {SESSION_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </L>
      {packages.length ? (
        <L label="Package" full>
          <select name="packageId" className="field" defaultValue="">
            <option value="">Not sure yet</option>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {p.price ? ` — ${p.price}` : ""}
              </option>
            ))}
          </select>
        </L>
      ) : null}
      <L label="Preferred date">
        <input name="preferredDate" type="date" className="field" />
      </L>
      <L label="Preferred time">
        <select name="preferredTime" className="field" defaultValue="">
          <option value="">Flexible</option>
          <option>Morning</option>
          <option>Afternoon</option>
          <option>Golden hour / evening</option>
        </select>
      </L>
      <L label="Location" full>
        <input name="location" className="field" placeholder="City, venue, or 'studio'" />
      </L>
      <L label="Tell me about your vision" full>
        <textarea name="message" rows={4} className="field resize-none" />
      </L>
      {state?.error ? <p className="text-sm text-red-600 sm:col-span-2">{state.error}</p> : null}
      <div className="text-center sm:col-span-2">
        <button className="btn btn-solid" disabled={pending}>
          {pending ? "Sending…" : "Send request"}
        </button>
      </div>
    </form>
  );
}

function L({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
