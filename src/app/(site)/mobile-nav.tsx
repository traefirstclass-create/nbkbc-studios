"use client";

import Link from "next/link";
import { useState } from "react";

export function MobileNav({ items }: { items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-2">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
          <path d="M4 8h16M4 16h16" />
        </svg>
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-white text-black fade-in">
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute top-6 right-6 p-2">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <Link href="/" onClick={() => setOpen(false)} className="font-serif text-3xl">
            Home
          </Link>
          {items.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="font-serif text-3xl">
              {n.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
