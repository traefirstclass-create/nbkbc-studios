"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { uploadSiteAsset } from "@/lib/image-client";

/** Single image picker that uploads to Blob and stores the URL in a hidden form field. */
export function ImageField({ name, label, initial, hint, dark }: { name: string; label: string; initial: string | null; hint?: string; dark?: boolean }) {
  const [url, setUrl] = useState(initial ?? "");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div>
      <span className="a-label">{label}</span>
      <input type="hidden" name={name} value={url} />
      <div className="flex items-center gap-4">
        <div className={`flex h-20 w-32 items-center justify-center overflow-hidden rounded-lg border border-stone-200 ${dark ? "bg-stone-900" : "bg-stone-50"}`}>
          {url ? <img src={url} alt="" className="max-h-full max-w-full object-contain" /> : <span className="text-xs text-stone-400">None</span>}
        </div>
        <div className="flex flex-col gap-2">
          <input
            ref={ref}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              setBusy(true);
              try {
                setUrl(await uploadSiteAsset(f));
              } catch (err) {
                alert("Upload failed: " + (err as Error).message);
              } finally {
                setBusy(false);
                e.target.value = "";
              }
            }}
          />
          <button type="button" className="a-btn a-btn-outline" disabled={busy} onClick={() => ref.current?.click()}>
            {busy ? "Uploading…" : url ? "Replace" : "Upload"}
          </button>
          {url ? (
            <button type="button" className="text-left text-xs text-stone-500 hover:text-red-600" onClick={() => setUrl("")}>
              Remove
            </button>
          ) : null}
        </div>
      </div>
      {hint ? <p className="mt-1.5 text-xs text-stone-400">{hint}</p> : null}
    </div>
  );
}
