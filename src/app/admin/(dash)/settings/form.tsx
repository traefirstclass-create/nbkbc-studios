"use client";

import { useState, useTransition } from "react";
import { updateSiteSettings } from "@/app/admin/actions";
import { ImageField } from "@/components/admin/image-field";
import type { SiteSettings } from "@/db/schema";

export function SiteSettingsForm({ s }: { s: SiteSettings }) {
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);
  return (
    <form
      className="mt-6 space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        start(async () => {
          await updateSiteSettings(f);
          setSaved(true);
          setTimeout(() => setSaved(false), 2500);
        });
      }}
    >
      <section className="a-card grid gap-5 p-6 sm:grid-cols-2">
        <h2 className="font-medium sm:col-span-2">Brand</h2>
        <F label="Business name" name="businessName" v={s.businessName} />
        <F label="Tagline" name="tagline" v={s.tagline} placeholder="Photography" />
        <ImageField name="logoUrl" label="Logo" initial={s.logoUrl} hint="Transparent PNG or SVG works best. Used on the site and every client gallery." />
        <div>
          <label className="a-label">Accent color</label>
          <input type="color" name="accentColor" defaultValue={s.accentColor} className="h-10 w-16 cursor-pointer rounded border border-stone-200" />
        </div>
      </section>

      <section className="a-card grid gap-5 p-6">
        <h2 className="font-medium">Homepage</h2>
        <F label="Headline" name="heroHeadline" v={s.heroHeadline} />
        <ImageField name="heroImageUrl" label="Hero image" initial={s.heroImageUrl} hint="Large landscape image shown full-screen on the homepage." />
      </section>

      <section className="a-card grid gap-5 p-6">
        <h2 className="font-medium">About</h2>
        <F label="Title" name="aboutTitle" v={s.aboutTitle} />
        <div>
          <label className="a-label">About text</label>
          <textarea name="aboutText" defaultValue={s.aboutText} rows={6} className="a-input" placeholder="Tell clients who you are and how you work…" />
        </div>
        <ImageField name="aboutImageUrl" label="Portrait / about image" initial={s.aboutImageUrl} />
      </section>

      <section className="a-card grid gap-5 p-6 sm:grid-cols-2">
        <h2 className="font-medium sm:col-span-2">Contact</h2>
        <F label="Email" name="email" v={s.email} type="email" />
        <F label="Phone" name="phone" v={s.phone} />
        <F label="Location / service area" name="location" v={s.location} />
        <F label="Instagram handle" name="instagram" v={s.instagram} placeholder="nbkbcstudios" />
      </section>

      <div className="sticky bottom-4 flex items-center gap-3">
        <button className="a-btn shadow-lg" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </button>
        {saved ? <span className="text-sm text-emerald-700">Saved ✓</span> : null}
      </div>
    </form>
  );
}

function F({ label, name, v, type = "text", placeholder }: { label: string; name: string; v: string | null; type?: string; placeholder?: string }) {
  return (
    <div>
      <label className="a-label">{label}</label>
      <input name={name} type={type} defaultValue={v ?? ""} placeholder={placeholder} className="a-input" />
    </div>
  );
}
