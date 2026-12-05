import type { Metadata } from "next";
import { getPortfolio } from "@/lib/data";
import { PortfolioIndex } from "./portfolio-index";

export const metadata: Metadata = { title: "Portfolio" };

export default async function PortfolioPage() {
  const items = await getPortfolio();
  return (
    <main className="mx-auto max-w-7xl px-6 pt-10 pb-24 md:px-10">
      <header className="mb-12 text-center">
        <p className="eyebrow text-stone-500">Selected work</p>
        <h1 className="mt-3 font-serif text-5xl md:text-6xl">Portfolio</h1>
      </header>
      {items.length === 0 ? <p className="py-20 text-center text-stone-500">New work coming soon.</p> : <PortfolioIndex items={items} />}
    </main>
  );
}
