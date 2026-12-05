/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Metadata } from "next";
import { getPortfolio } from "@/lib/data";

export const metadata: Metadata = { title: "Portfolio" };

export default async function PortfolioPage() {
  const items = await getPortfolio();
  const categories = [...new Set(items.map((i) => i.category).filter(Boolean))] as string[];

  return (
    <main className="mx-auto max-w-7xl px-6 pt-10 pb-24 md:px-10">
      <header className="mb-16 text-center">
        <p className="eyebrow text-stone-500">Selected work</p>
        <h1 className="mt-3 font-serif text-5xl md:text-6xl">Portfolio</h1>
      </header>
      {items.length === 0 ? (
        <p className="py-20 text-center text-stone-500">New work coming soon.</p>
      ) : (
        (categories.length ? categories : [null]).map((cat) => {
          const list = cat ? items.filter((i) => i.category === cat) : items;
          return (
            <section key={cat ?? "all"} className="mb-20">
              {cat ? <h2 className="eyebrow mb-8 text-center text-stone-500">{cat}</h2> : null}
              <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((g) => (
                  <Link key={g.id} href={`/portfolio/${g.slug}`} className="group block">
                    <div className="aspect-[4/5] overflow-hidden bg-stone-100">
                      {g.cover ? (
                        <img src={g.cover.url} alt={g.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
                      ) : null}
                    </div>
                    <p className="mt-4 text-center font-serif text-2xl">{g.title}</p>
                  </Link>
                ))}
              </div>
            </section>
          );
        })
      )}
      {items.some((i) => !i.category) && categories.length ? (
        <section>
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {items
              .filter((i) => !i.category)
              .map((g) => (
                <Link key={g.id} href={`/portfolio/${g.slug}`} className="group block">
                  <div className="aspect-[4/5] overflow-hidden bg-stone-100">
                    {g.cover ? <img src={g.cover.url} alt={g.title} loading="lazy" className="h-full w-full object-cover" /> : null}
                  </div>
                  <p className="mt-4 text-center font-serif text-2xl">{g.title}</p>
                </Link>
              ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
