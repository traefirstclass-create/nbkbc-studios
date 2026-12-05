"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import type { PortfolioItem } from "@/lib/data";

export function PortfolioIndex({ items }: { items: PortfolioItem[] }) {
  const categories = [...new Set(items.map((i) => i.category).filter((c): c is string => !!c))];
  const [active, setActive] = useState<string | null>(null);
  const shown = active ? items.filter((i) => i.category === active) : items;

  return (
    <>
      {categories.length > 1 ? (
        <nav className="mb-14 flex flex-wrap justify-center gap-x-8 gap-y-3">
          {[null, ...categories].map((c) => (
            <button
              key={c ?? "all"}
              onClick={() => setActive(c)}
              className={`eyebrow border-b pb-1 transition ${active === c ? "border-current text-black" : "border-transparent text-stone-400 hover:text-black"}`}
            >
              {c ?? "All"}
            </button>
          ))}
        </nav>
      ) : null}
      <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((g) => (
          <Link key={g.id} href={`/portfolio/${g.slug}`} className="group block fade-in">
            <div className="aspect-[4/5] overflow-hidden bg-stone-100">
              {g.cover ? (
                <img src={g.cover.url} alt={g.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
              ) : null}
            </div>
            {g.category ? <p className="eyebrow mt-4 text-center text-stone-400">{g.category}</p> : null}
            <p className="mt-1 text-center font-serif text-2xl">{g.title}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
