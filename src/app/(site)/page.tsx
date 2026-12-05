/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { getActivePackages, getPortfolio, getSettings } from "@/lib/data";

export default async function HomePage() {
  const [s, portfolio, pkgs] = await Promise.all([getSettings(), getPortfolio(), getActivePackages()]);
  const hero = s.heroImageUrl;
  // Without a hero image, show a 3-up collage of portfolio covers (works well with portrait photos).
  const collage = hero ? [] : portfolio.flatMap((g) => (g.cover ? [g.cover.url] : [])).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="px-4 md:px-10">
        <div className="relative mx-auto h-[78svh] max-w-[1600px] overflow-hidden bg-stone-200">
          {hero ? <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
          {collage.length ? (
            <div className="absolute inset-0 grid grid-cols-2 gap-1 md:grid-cols-3 md:gap-2">
              {collage.map((url, i) => (
                <img key={url} src={url} alt="" className={`h-full w-full object-cover ${i === 2 ? "hidden md:block" : ""}`} />
              ))}
            </div>
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white md:p-16">
            <p className="eyebrow text-white/80">{s.tagline}</p>
            <h1 className="mt-3 max-w-3xl font-serif text-5xl leading-[1.05] font-light md:text-7xl">{s.heroHeadline}</h1>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book" className="btn border-white bg-white text-black hover:bg-transparent hover:text-white">
                Book a session
              </Link>
              <Link href="/portfolio" className="btn border-white/80 text-white hover:bg-white hover:text-black">
                View portfolio
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured work */}
      {portfolio.length > 0 ? (
        <section className="mx-auto max-w-7xl px-6 py-24 md:px-10">
          <div className="mb-12 flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-stone-500">Selected work</p>
              <h2 className="mt-2 font-serif text-4xl md:text-5xl">Portfolio</h2>
            </div>
            <Link href="/portfolio" className="eyebrow hidden border-b border-current pb-1 md:block">
              See all
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {portfolio.slice(0, 6).map((g) => (
              <Link key={g.id} href={`/portfolio/${g.slug}`} className="group block">
                <div className="aspect-[4/5] overflow-hidden bg-stone-100">
                  {g.cover ? (
                    <img src={g.cover.url} alt={g.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
                  ) : null}
                </div>
                <p className="eyebrow mt-4 text-stone-500">{g.category ?? "Session"}</p>
                <p className="mt-1 font-serif text-2xl">{g.title}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* About teaser */}
      {s.aboutText ? (
        <section className="bg-stone-soft">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:px-10">
            {s.aboutImageUrl ? <img src={s.aboutImageUrl} alt="" className="aspect-[4/5] w-full object-cover" loading="lazy" /> : null}
            <div className={s.aboutImageUrl ? "" : "md:col-span-2 md:mx-auto md:max-w-2xl md:text-center"}>
              <p className="eyebrow text-stone-500">Hello</p>
              <h2 className="mt-2 font-serif text-4xl md:text-5xl">{s.aboutTitle}</h2>
              <p className="mt-6 line-clamp-6 leading-relaxed whitespace-pre-line text-stone-600">{s.aboutText}</p>
              <Link href="/about" className="btn btn-ghost mt-8">
                More about me
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* Packages teaser */}
      {pkgs.length > 0 ? (
        <section className="mx-auto max-w-7xl px-6 py-24 text-center md:px-10">
          <p className="eyebrow text-stone-500">Sessions</p>
          <h2 className="mt-2 font-serif text-4xl md:text-5xl">Let’s create something together</h2>
          <div className="mt-12 grid gap-6 text-left md:grid-cols-3">
            {pkgs.slice(0, 3).map((p) => (
              <div key={p.id} className="border border-stone-200 p-8">
                <p className="font-serif text-2xl">{p.name}</p>
                {p.price ? <p className="mt-1 text-stone-500">{p.price}</p> : null}
                {p.duration ? <p className="eyebrow mt-4 text-stone-400">{p.duration}</p> : null}
              </div>
            ))}
          </div>
          <Link href="/book" className="btn btn-solid mt-12">
            Check availability
          </Link>
        </section>
      ) : (
        <section className="mx-auto max-w-3xl px-6 py-24 text-center">
          <h2 className="font-serif text-4xl md:text-5xl">Let’s create something together</h2>
          <Link href="/book" className="btn btn-solid mt-10">
            Book a session
          </Link>
        </section>
      )}
    </>
  );
}
