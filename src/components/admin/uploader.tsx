"use client";

import { useRef, useState } from "react";
import { addPhoto, finishUpload } from "@/app/admin/actions";
import { uploadPhotoVariants } from "@/lib/image-client";

type Status = { done: number; total: number; failed: string[] };

export function Uploader({ galleryId, collectionId, collectionName }: { galleryId: string; collectionId: string; collectionName: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [dragging, setDragging] = useState(false);
  const busy = status !== null && status.done + status.failed.length < status.total;

  async function run(files: File[]) {
    const images = files
      .filter((f) => /^image\/(jpeg|png|webp|avif)$/.test(f.type))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (!images.length) return;
    const st: Status = { done: 0, total: images.length, failed: [] };
    setStatus({ ...st });

    let cursor = 0;
    const worker = async () => {
      while (cursor < images.length) {
        const file = images[cursor++];
        try {
          const p = await uploadPhotoVariants(file, `galleries/${galleryId}`);
          await addPhoto(galleryId, collectionId, p);
          st.done++;
        } catch (err) {
          console.error(err);
          st.failed.push(file.name);
        }
        setStatus({ ...st, failed: [...st.failed] });
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    await finishUpload();
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!busy) run(Array.from(e.dataTransfer.files));
      }}
      className={`rounded-xl border-2 border-dashed p-6 text-center transition ${dragging ? "border-stone-900 bg-stone-50" : "border-stone-200"}`}
    >
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        hidden
        onChange={(e) => {
          run(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      {status && busy ? (
        <div>
          <p className="text-sm font-medium">
            Uploading {status.done + status.failed.length + 1 > status.total ? status.total : status.done + status.failed.length + 1} of {status.total}…
          </p>
          <div className="mx-auto mt-3 h-1.5 max-w-sm overflow-hidden rounded-full bg-stone-100">
            <div className="h-full bg-stone-900 transition-all" style={{ width: `${((status.done + status.failed.length) / status.total) * 100}%` }} />
          </div>
          <p className="mt-2 text-xs text-stone-500">Keep this tab open until uploading finishes.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-stone-600">
            Drag &amp; drop photos here to add them to <strong>{collectionName}</strong>
          </p>
          <button type="button" className="a-btn mt-3" onClick={() => input.current?.click()}>
            Choose photos
          </button>
          {status ? (
            <p className="mt-3 text-xs text-stone-500">
              Uploaded {status.done} photo{status.done === 1 ? "" : "s"}.
              {status.failed.length ? <span className="text-red-600"> Failed: {status.failed.join(", ")}</span> : null}
            </p>
          ) : (
            <p className="mt-2 text-xs text-stone-400">JPEG, PNG or WebP · full-resolution originals are kept for downloads</p>
          )}
        </>
      )}
    </div>
  );
}
