import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPortfolio, getPortfolioGallery } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { PortfolioGrid } from "./portfolio-grid";

export async function generateStaticParams() {
  const items = await getPortfolio();
  // At least one param is required for build-time validation; unknown slugs still render on demand.
  return items.length ? items.map((i) => ({ slug: i.slug })) : [{ slug: "__placeholder" }];
}

export default function Page({ params }: PageProps<"/portfolio/[slug]">) {
  return (
    <Suspense fallback={<div className="py-40 text-center text-xs tracking-[0.3em] text-stone-400 uppercase">Loading…</div>}>
      <PortfolioGallery params={params} />
    </Suspense>
  );
}

async function PortfolioGallery({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = await getPortfolioGallery(slug);
  if (!g) notFound();
  return (
    <main className="mx-auto max-w-[1600px] px-4 pt-10 pb-24 md:px-10">
      <header className="mb-14 text-center">
        <Link href="/portfolio" className="eyebrow text-stone-500 hover:text-black">
          ← Portfolio
        </Link>
        <h1 className="mt-4 font-serif text-5xl md:text-6xl">{g.title}</h1>
        <p className="eyebrow mt-3 text-stone-500">{[g.category, g.eventDate ? formatDate(g.eventDate) : null].filter(Boolean).join(" · ")}</p>
      </header>
      <PortfolioGrid photos={g.photos} />
      <div className="mt-20 text-center">
        <Link href="/book" className="btn btn-solid">
          Book your session
        </Link>
      </div>
    </main>
  );
}
