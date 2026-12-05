"use client";
/* eslint-disable @next/next/no-img-element */
import { useState, useTransition } from "react";
import { createCollection } from "@/app/admin/actions";

type Visitor = { id: string; email: string; name: string | null; submittedAt: string | null; submitNote: string | null };
type Fav = { visitorId: string; photoId: string; note: string | null };
type P = { id: string; collectionId: string; thumb: string; filename: string };

export function Selections({
  visitors,
  favorites,
  photos,
  collections,
  galleryId,
}: {
  visitors: Visitor[];
  favorites: Fav[];
  photos: P[];
  collections: { id: string; name: string }[];
  galleryId: string;
}) {
  const [active, setActive] = useState(visitors[0]?.id ?? "");
  const [copied, setCopied] = useState<string | null>(null);
  const [, start] = useTransition();

  if (visitors.length === 0) {
    return (
      <div className="a-card p-10 text-center">
        <p className="font-serif text-2xl">No selections yet</p>
        <p className="mt-2 text-sm text-stone-500">When your client hearts photos, you’ll see their picks here — even before they press submit.</p>
      </div>
    );
  }

  const v = visitors.find((x) => x.id === active) ?? visitors[0];
  const picks = favorites
    .filter((f) => f.visitorId === v.id)
    .map((f) => ({ ...f, photo: photos.find((p) => p.id === f.photoId) }))
    .filter((f): f is Fav & { photo: P } => !!f.photo)
    .sort((a, b) => a.photo.filename.localeCompare(b.photo.filename, undefined, { numeric: true }));

  const copy = async (label: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };
  const stems = picks.map((p) => p.photo.filename.replace(/\.[^.]+$/, ""));

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="space-y-1">
        {visitors.map((x) => {
          const n = favorites.filter((f) => f.visitorId === x.id).length;
          return (
            <button
              key={x.id}
              onClick={() => setActive(x.id)}
              className={`w-full rounded-lg px-3 py-2.5 text-left text-sm ${x.id === v.id ? "bg-white shadow-sm ring-1 ring-stone-200" : "hover:bg-white"}`}
            >
              <p className="truncate font-medium">{x.name || x.email}</p>
              <p className="text-xs text-stone-500">
                ♥ {n} · {x.submittedAt ? <span className="text-emerald-700">Submitted {new Date(x.submittedAt).toLocaleDateString()}</span> : "In progress"}
              </p>
            </button>
          );
        })}
      </aside>

      <section className="space-y-4">
        <div className="a-card space-y-3 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium">{v.name ? `${v.name} · ${v.email}` : v.email}</p>
              <p className="text-sm text-stone-500">{picks.length} photos selected</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="a-btn a-btn-outline" onClick={() => copy("lr", stems.join(", "))} title="Paste into Lightroom's Library Filter → Text → Filename 'contains'">
                {copied === "lr" ? "Copied ✓" : "Copy for Lightroom"}
              </button>
              <button className="a-btn a-btn-outline" onClick={() => copy("list", picks.map((p) => p.photo.filename + (p.note ? ` — ${p.note}` : "")).join("\n"))}>
                {copied === "list" ? "Copied ✓" : "Copy filenames + notes"}
              </button>
              <button
                className="a-btn a-btn-outline"
                title="Creates an empty 'Edited' style set to upload the finished images into"
                onClick={() => start(() => createCollection(galleryId, `Edits for ${v.name || v.email.split("@")[0]}`, "edited"))}
              >
                + Set for edits
              </button>
            </div>
          </div>
          {v.submitNote ? <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">“{v.submitNote}”</p> : null}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {picks.map((p) => (
            <figure key={p.photoId} className="a-card overflow-hidden">
              <img src={p.photo.thumb} alt="" className="aspect-square w-full object-cover" loading="lazy" />
              <figcaption className="space-y-1 p-2 text-xs">
                <p className="truncate font-medium" title={p.photo.filename}>
                  {p.photo.filename}
                </p>
                <p className="text-stone-400">{collections.find((c) => c.id === p.photo.collectionId)?.name}</p>
                {p.note ? <p className="rounded bg-stone-50 p-1.5 text-stone-700">✎ {p.note}</p> : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
