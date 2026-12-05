"use client";
/* eslint-disable @next/next/no-img-element */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { unlockGallery } from "../actions";

export function PasswordGate({ slug, title, brand, logoUrl }: { slug: string; title: string; brand: string; logoUrl: string | null }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        {logoUrl ? (
          <img src={logoUrl} alt={brand} className="mx-auto mb-12 h-10 w-auto" />
        ) : (
          <p className="g-heading mb-12 text-sm tracking-[0.3em] uppercase">{brand}</p>
        )}
        <h1 className="g-heading text-4xl font-light">{title}</h1>
        <p className="g-muted mt-3 text-sm">This gallery is private. Enter the password you received to continue.</p>
        <form
          className="mt-10 space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            start(async () => {
              const res = await unlockGallery(slug, pw);
              if (res.ok) router.refresh();
              else setError(res.error ?? "Something went wrong");
            });
          }}
        >
          <input
            type="password"
            className="g-input text-center tracking-widest"
            placeholder="Password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            autoFocus
            required
          />
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
          <button className="g-btn w-full justify-center" disabled={pending}>
            {pending ? "Checking…" : "Enter Gallery"}
          </button>
        </form>
      </div>
    </div>
  );
}
