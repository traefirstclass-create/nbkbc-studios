"use client";

import { useState, useTransition } from "react";
import { deleteGallery, updateGallerySettings } from "@/app/admin/actions";
import type { Gallery } from "@/db/schema";

export function SettingsForm({ gallery }: { gallery: Gallery }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="max-w-3xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => {
          const r = await updateGallerySettings(gallery.id, form);
          setMsg(r.ok ? { ok: true, text: r.slug !== form.get("slug") ? `Saved — link changed to /g/${r.slug} (already taken).` : "Saved." } : { ok: false, text: r.error ?? "Error" });
        });
      }}
    >
      <section className="a-card grid gap-4 p-6 sm:grid-cols-2">
        <h2 className="font-medium sm:col-span-2">Details</h2>
        <Field label="Gallery title" name="title" defaultValue={gallery.title} required />
        <div>
          <label className="a-label">Gallery link</label>
          <div className="flex items-center">
            <span className="rounded-l-lg border border-r-0 border-stone-200 bg-stone-50 px-2 py-2 text-sm text-stone-500">/g/</span>
            <input name="slug" defaultValue={gallery.slug} className="a-input rounded-l-none" required />
          </div>
        </div>
        <Field label="Client name" name="clientName" defaultValue={gallery.clientName} />
        <Field label="Client email" name="clientEmail" type="email" defaultValue={gallery.clientEmail} />
        <Field label="Session date" name="eventDate" type="date" defaultValue={gallery.eventDate} />
        <div>
          <label className="a-label">Status</label>
          <select name="status" defaultValue={gallery.status} className="a-input">
            <option value="draft">Draft (hidden)</option>
            <option value="published">Published (client can view)</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="a-label">Welcome message</label>
          <textarea name="welcomeMessage" defaultValue={gallery.welcomeMessage ?? ""} rows={3} className="a-input" placeholder="A short note shown above the photos." />
        </div>
      </section>

      <section className="a-card grid gap-4 p-6 sm:grid-cols-2">
        <h2 className="font-medium sm:col-span-2">Access & client actions</h2>
        <Field label="Password" name="password" defaultValue={gallery.password} placeholder="Leave blank for link-only access" />
        <Field label="Selection limit" name="selectionLimit" type="number" defaultValue={gallery.selectionLimit?.toString()} placeholder="No limit" />
        <Toggle name="allowFavorites" label="Clients can favorite & submit selections" defaultChecked={gallery.allowFavorites} />
        <Toggle name="allowDownloads" label="Allow full-resolution downloads" defaultChecked={gallery.allowDownloads} />
      </section>

      <section className="a-card grid gap-4 p-6 sm:grid-cols-2">
        <h2 className="font-medium sm:col-span-2">Public portfolio</h2>
        <Toggle name="showOnPortfolio" label="Feature on my public portfolio (edited sets only, never proofs)" defaultChecked={gallery.showOnPortfolio} />
        <Field label="Portfolio category" name="portfolioCategory" defaultValue={gallery.portfolioCategory} placeholder="e.g. Weddings, Portraits" />
      </section>

      <div className="flex items-center gap-4">
        <button className="a-btn" disabled={pending}>
          {pending ? "Saving…" : "Save settings"}
        </button>
        {msg ? <span className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.text}</span> : null}
        <button
          type="button"
          className="a-btn a-btn-danger ml-auto"
          onClick={() => {
            if (confirm(`Permanently delete "${gallery.title}" and all of its photos and client selections?`)) start(() => deleteGallery(gallery.id));
          }}
        >
          Delete gallery
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  placeholder,
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="a-label">{label}</label>
      <input name={name} type={type} defaultValue={defaultValue ?? ""} placeholder={placeholder} required={required} className="a-input" min={type === "number" ? 1 : undefined} />
    </div>
  );
}

function Toggle({ name, label, defaultChecked }: { name: string; label: string; defaultChecked: boolean }) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-4 w-4 accent-stone-900" />
      {label}
    </label>
  );
}
