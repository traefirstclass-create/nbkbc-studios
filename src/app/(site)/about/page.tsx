/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Metadata } from "next";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <main className="mx-auto max-w-7xl px-6 pt-10 pb-24 md:px-10">
      <div className="grid items-start gap-14 md:grid-cols-2">
        {s.aboutImageUrl ? <img src={s.aboutImageUrl} alt="" className="aspect-[4/5] w-full object-cover" /> : <div className="aspect-[4/5] w-full bg-stone-100" />}
        <div className="md:pt-10">
          <p className="eyebrow text-stone-500">Hello</p>
          <h1 className="mt-3 font-serif text-5xl md:text-6xl">{s.aboutTitle}</h1>
          <div className="mt-8 space-y-4 leading-relaxed whitespace-pre-line text-stone-600">
            {s.aboutText || "Add your story in Admin → Site & Brand."}
          </div>
          <div className="mt-10 space-y-1 text-sm text-stone-600">
            {s.location ? <p>{s.location}</p> : null}
            {s.email ? (
              <p>
                <a href={`mailto:${s.email}`} className="hover:text-black">
                  {s.email}
                </a>
              </p>
            ) : null}
          </div>
          <Link href="/book" className="btn btn-solid mt-10">
            Work with me
          </Link>
        </div>
      </div>
    </main>
  );
}
