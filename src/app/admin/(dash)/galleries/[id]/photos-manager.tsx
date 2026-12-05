"use client";
/* eslint-disable @next/next/no-img-element */
import { useState, useTransition } from "react";
import { Uploader } from "@/components/admin/uploader";
import {
  createCollection,
  deleteCollection,
  deletePhotos,
  movePhotos,
  setCoverPhoto,
  sortPhotosByFilename,
  updateCollection,
} from "@/app/admin/actions";

type Col = { id: string; name: string; kind: "proofs" | "edited" | "other"; hidden: boolean };
type P = { id: string; collectionId: string; thumb: string; filename: string; width: number; height: number };

const KIND_LABEL = { proofs: "Proofs (clients pick favorites)", edited: "Edited / finals", other: "Other" };

export function PhotosManager({ galleryId, coverPhotoId, collections, photos }: { galleryId: string; coverPhotoId: string | null; collections: Col[]; photos: P[] }) {
  const [active, setActive] = useState(collections[0]?.id ?? "");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, start] = useTransition();
  const [adding, setAdding] = useState(false);

  const col = collections.find((c) => c.id === active) ?? collections[0];
  const shown = photos.filter((p) => p.collectionId === col?.id);
  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      {/* Collections sidebar */}
      <aside className="space-y-1">
        <p className="mb-2 text-xs font-medium tracking-wide text-stone-500 uppercase">Sets</p>
        {collections.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setActive(c.id);
              setSelected(new Set());
            }}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${c.id === col?.id ? "bg-white font-medium shadow-sm ring-1 ring-stone-200" : "text-stone-600 hover:bg-white"}`}
          >
            <span className={c.hidden ? "text-stone-400 line-through" : ""}>{c.name}</span>
            <span className="text-xs text-stone-400">{photos.filter((p) => p.collectionId === c.id).length}</span>
          </button>
        ))}
        {adding ? (
          <form
            className="space-y-2 rounded-lg bg-white p-3 ring-1 ring-stone-200"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              start(async () => {
                await createCollection(galleryId, String(f.get("name")), f.get("kind") as Col["kind"]);
                setAdding(false);
              });
            }}
          >
            <input name="name" className="a-input" placeholder="Set name" required autoFocus />
            <select name="kind" className="a-input" defaultValue="other">
              <option value="proofs">Proofs</option>
              <option value="edited">Edited</option>
              <option value="other">Other</option>
            </select>
            <div className="flex gap-2">
              <button className="a-btn flex-1" disabled={pending}>
                Add
              </button>
              <button type="button" className="a-btn a-btn-outline" onClick={() => setAdding(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button onClick={() => setAdding(true)} className="w-full rounded-lg px-3 py-2 text-left text-sm text-stone-500 hover:bg-white">
            + Add set
          </button>
        )}
      </aside>

      {col ? (
        <section className="space-y-4">
          <div className="a-card flex flex-wrap items-center gap-3 p-4">
            <input
              key={col.id + col.name}
              defaultValue={col.name}
              className="a-input max-w-[200px]"
              onBlur={(e) => e.target.value.trim() && e.target.value !== col.name && start(() => updateCollection(galleryId, col.id, { name: e.target.value }))}
            />
            <select
              className="a-input max-w-[260px]"
              value={col.kind}
              onChange={(e) => start(() => updateCollection(galleryId, col.id, { kind: e.target.value as Col["kind"] }))}
            >
              {Object.entries(KIND_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm text-stone-600">
              <input type="checkbox" checked={col.hidden} onChange={(e) => start(() => updateCollection(galleryId, col.id, { hidden: e.target.checked }))} />
              Hide from client
            </label>
            <div className="ml-auto flex gap-2">
              <button className="a-btn a-btn-outline" disabled={pending} onClick={() => start(() => sortPhotosByFilename(galleryId, col.id))}>
                Sort by filename
              </button>
              <button
                className="a-btn a-btn-danger"
                disabled={pending}
                onClick={() => {
                  if (confirm(`Delete the "${col.name}" set and all ${shown.length} photos in it? This can't be undone.`))
                    start(() => deleteCollection(galleryId, col.id));
                }}
              >
                Delete set
              </button>
            </div>
          </div>

          <Uploader galleryId={galleryId} collectionId={col.id} collectionName={col.name} />

          {selected.size > 0 ? (
            <div className="sticky top-16 z-30 flex flex-wrap items-center gap-3 rounded-xl bg-stone-900 px-4 py-3 text-sm text-white shadow-lg">
              <span>{selected.size} selected</span>
              <button className="underline-offset-2 hover:underline" onClick={() => setSelected(new Set(shown.map((p) => p.id)))}>
                Select all
              </button>
              <button className="underline-offset-2 hover:underline" onClick={() => setSelected(new Set())}>
                Clear
              </button>
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <select
                  className="rounded-md bg-white/10 px-2 py-1.5"
                  value=""
                  onChange={(e) => {
                    const to = e.target.value;
                    if (!to) return;
                    start(async () => {
                      await movePhotos(galleryId, [...selected], to);
                      setSelected(new Set());
                    });
                  }}
                >
                  <option value="">Move to…</option>
                  {collections
                    .filter((c) => c.id !== col.id)
                    .map((c) => (
                      <option key={c.id} value={c.id} className="text-black">
                        {c.name}
                      </option>
                    ))}
                </select>
                <button
                  className="rounded-md bg-red-500 px-3 py-1.5 hover:bg-red-600"
                  disabled={pending}
                  onClick={() => {
                    if (confirm(`Delete ${selected.size} photo(s)? This can't be undone.`))
                      start(async () => {
                        await deletePhotos(galleryId, [...selected]);
                        setSelected(new Set());
                      });
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ) : null}

          {shown.length === 0 ? (
            <p className="py-10 text-center text-sm text-stone-500">No photos in this set yet.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {shown.map((p) => {
                const isSel = selected.has(p.id);
                return (
                  <div key={p.id} className={`group relative aspect-square overflow-hidden rounded-md bg-stone-100 ${isSel ? "ring-2 ring-stone-900 ring-offset-2" : ""}`}>
                    <button className="h-full w-full" onClick={() => toggle(p.id)} title={p.filename}>
                      <img src={p.thumb} alt={p.filename} loading="lazy" className="h-full w-full object-cover" />
                    </button>
                    <span
                      className={`pointer-events-none absolute top-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded-full border text-[0.65rem] ${isSel ? "border-stone-900 bg-stone-900 text-white" : "border-white bg-black/20 text-transparent"}`}
                    >
                      ✓
                    </span>
                    {coverPhotoId === p.id ? (
                      <span className="absolute top-1.5 right-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[0.6rem] font-medium">COVER</span>
                    ) : (
                      <button
                        onClick={() => start(() => setCoverPhoto(galleryId, p.id))}
                        className="absolute top-1.5 right-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[0.6rem] font-medium opacity-0 group-hover:opacity-100"
                      >
                        Set cover
                      </button>
                    )}
                    <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/60 px-1.5 pt-4 pb-1 text-[0.6rem] text-white opacity-0 group-hover:opacity-100">
                      {p.filename}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <p className="text-sm text-stone-500">Add a set to start uploading.</p>
      )}
    </div>
  );
}
