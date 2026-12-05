/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { getSettings } from "@/lib/data";
import { MobileNav } from "./mobile-nav";

const NAV = [
  { href: "/portfolio", label: "Portfolio" },
  { href: "/about", label: "About" },
  { href: "/book", label: "Book" },
  { href: "/client", label: "Client Login" },
];

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <div className="flex min-h-svh flex-col" style={{ ["--accent" as string]: s.accentColor }}>
      <header className="relative z-40 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10">
          <Link href="/" className="flex items-center" aria-label={s.businessName}>
            {s.logoUrl ? (
              <img src={s.logoUrl} alt={s.businessName} className="h-10 w-auto md:h-12" />
            ) : (
              <span className="font-serif text-xl tracking-[0.25em] uppercase md:text-2xl">{s.businessName}</span>
            )}
          </Link>
          <nav className="hidden items-center gap-10 md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="eyebrow transition-opacity hover:opacity-60">
                {n.label}
              </Link>
            ))}
          </nav>
          <MobileNav items={NAV} />
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-3 md:px-10">
          <div>
            <p className="font-serif text-2xl">{s.businessName}</p>
            <p className="eyebrow mt-2 text-stone-500">{s.tagline}</p>
          </div>
          <div className="space-y-1 text-sm text-stone-600">
            {s.email ? (
              <p>
                <a href={`mailto:${s.email}`} className="hover:text-black">
                  {s.email}
                </a>
              </p>
            ) : null}
            {s.phone ? <p>{s.phone}</p> : null}
            {s.location ? <p>{s.location}</p> : null}
            {s.instagram ? (
              <p>
                <a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noreferrer" className="hover:text-black">
                  @{s.instagram}
                </a>
              </p>
            ) : null}
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="eyebrow text-stone-500 hover:text-black">
                {n.label}
              </Link>
            ))}
          </div>
        </div>
        <p className="pb-8 text-center text-xs text-stone-400">
          © {s.businessName}
        </p>
      </footer>
    </div>
  );
}
