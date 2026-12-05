import type { Metadata } from "next";
import { getActivePackages, getSettings } from "@/lib/data";
import { BookingForm } from "./booking-form";

export const metadata: Metadata = { title: "Book a session" };

export default async function BookPage() {
  const [pkgs, s] = await Promise.all([getActivePackages(), getSettings()]);
  return (
    <main className="mx-auto max-w-6xl px-6 pt-10 pb-24 md:px-10">
      <header className="mb-16 text-center">
        <p className="eyebrow text-stone-500">Sessions &amp; Booking</p>
        <h1 className="mt-3 font-serif text-5xl md:text-6xl">Book a session</h1>
        <p className="mx-auto mt-4 max-w-xl text-stone-600">
          Choose a package, pick your preferred date, and tell me a little about what you have in mind. I’ll confirm availability within 48 hours.
        </p>
      </header>

      {pkgs.length > 0 ? (
        <div className="mb-20 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pkgs.map((p) => (
            <article key={p.id} className="flex flex-col border border-stone-200 p-8">
              <h2 className="font-serif text-3xl">{p.name}</h2>
              <div className="mt-2 flex items-baseline gap-3">
                {p.price ? <span className="text-lg">{p.price}</span> : null}
                {p.duration ? <span className="eyebrow text-stone-400">{p.duration}</span> : null}
              </div>
              {p.description ? (
                <ul className="mt-6 space-y-2 text-sm text-stone-600">
                  {p.description
                    .split("\n")
                    .filter((l) => l.trim())
                    .map((line, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-stone-300">—</span>
                        {line.replace(/^[-•*]\s*/, "")}
                      </li>
                    ))}
                </ul>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}

      <section className="mx-auto max-w-2xl">
        <h2 className="mb-8 text-center font-serif text-3xl">Request your date</h2>
        <BookingForm packages={pkgs.map((p) => ({ id: p.id, name: p.name, price: p.price }))} />
        {s.email ? (
          <p className="mt-10 text-center text-sm text-stone-500">
            Prefer email? <a href={`mailto:${s.email}`} className="underline">{s.email}</a>
          </p>
        ) : null}
      </section>
    </main>
  );
}
