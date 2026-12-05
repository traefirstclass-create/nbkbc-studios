"use client";

import { useState, useTransition } from "react";
import { updateGalleryTheme } from "@/app/admin/actions";
import { GalleryCover } from "@/components/gallery/cover";
import { PhotoGrid } from "@/components/gallery/photo-grid";
import {
  COVER_LAYOUTS,
  FONT_PAIRINGS,
  GRID_STYLES,
  PRESETS,
  themeStyle,
  type GalleryTheme,
} from "@/lib/themes";

type Props = {
  galleryId: string;
  initial: GalleryTheme;
  title: string;
  subtitle: string;
  coverUrl: string | null;
  brand: string;
  logoUrl: string | null;
  samplePhotos: { id: string; thumb: string; width: number; height: number }[];
};

export function DesignEditor({ galleryId, initial, title, subtitle, coverUrl, brand, logoUrl, samplePhotos }: Props) {
  const [theme, setTheme] = useState<GalleryTheme>(initial);
  const [saved, setSaved] = useState(true);
  const [pending, start] = useTransition();
  const set = <K extends keyof GalleryTheme>(k: K, v: GalleryTheme[K]) => {
    setTheme((t) => ({ ...t, [k]: v }));
    setSaved(false);
  };

  const placeholder = samplePhotos.length
    ? samplePhotos
    : Array.from({ length: 6 }, (_, i) => ({
        id: String(i),
        thumb: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${i % 2 ? 300 : 400}' height='${i % 2 ? 400 : 300}'><rect width='100%' height='100%' fill='%23d6d3d1'/></svg>`,
        width: i % 2 ? 300 : 400,
        height: i % 2 ? 400 : 300,
      }));

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      <div className="space-y-6">
        <Group label="Color theme">
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(PRESETS).map(([key, p]) => (
              <button
                key={key}
                onClick={() => set("preset", key as GalleryTheme["preset"])}
                className={`overflow-hidden rounded-lg border text-left text-xs ${theme.preset === key ? "border-stone-900 ring-1 ring-stone-900" : "border-stone-200"}`}
              >
                <div className="flex h-10" style={{ backgroundColor: p.palette.bg }}>
                  <div className="m-2 mt-auto h-2 w-8 rounded-full" style={{ backgroundColor: p.palette.fg }} />
                  <div className="mt-auto mb-2 h-2 w-3 rounded-full" style={{ backgroundColor: p.palette.accent }} />
                </div>
                <p className="px-2 py-1.5">{p.label}</p>
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <label className="text-sm text-stone-600">Accent color</label>
            <input
              type="color"
              value={theme.accent ?? PRESETS[theme.preset].palette.accent}
              onChange={(e) => set("accent", e.target.value)}
              className="h-8 w-12 cursor-pointer rounded border border-stone-200"
            />
            {theme.accent ? (
              <button className="text-xs text-stone-500 hover:underline" onClick={() => set("accent", null)}>
                Reset
              </button>
            ) : null}
          </div>
        </Group>

        <Group label="Typography">
          <Options value={theme.fonts} onChange={(v) => set("fonts", v)} options={Object.fromEntries(Object.entries(FONT_PAIRINGS).map(([k, v]) => [k, v.label]))} />
        </Group>

        <Group label="Cover style">
          <Options value={theme.cover} onChange={(v) => set("cover", v)} options={COVER_LAYOUTS} />
          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="text-stone-600">Image focus</span>
            {(["top", "center", "bottom"] as const).map((f) => (
              <button
                key={f}
                onClick={() => set("coverFocus", f)}
                className={`rounded-md px-2.5 py-1 capitalize ${theme.coverFocus === f ? "bg-stone-900 text-white" : "bg-stone-100"}`}
              >
                {f}
              </button>
            ))}
          </div>
        </Group>

        <Group label="Photo grid">
          <Options value={theme.grid} onChange={(v) => set("grid", v)} options={GRID_STYLES} />
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="a-label">Spacing</span>
              <select className="a-input" value={theme.spacing} onChange={(e) => set("spacing", e.target.value as GalleryTheme["spacing"])}>
                <option value="tight">Tight</option>
                <option value="regular">Regular</option>
                <option value="airy">Airy</option>
              </select>
            </div>
            <div>
              <span className="a-label">Columns (desktop)</span>
              <select className="a-input" value={theme.columns} onChange={(e) => set("columns", Number(e.target.value) as GalleryTheme["columns"])}>
                <option value={2}>2</option>
                <option value={3}>3</option>
                <option value={4}>4</option>
              </select>
            </div>
          </div>
        </Group>

        <div className="sticky bottom-4 flex items-center gap-3">
          <button
            className="a-btn"
            disabled={pending || saved}
            onClick={() =>
              start(async () => {
                await updateGalleryTheme(galleryId, theme);
                setSaved(true);
              })
            }
          >
            {pending ? "Saving…" : saved ? "Saved ✓" : "Save design"}
          </button>
          {!saved ? <span className="text-xs text-amber-700">Unsaved changes</span> : null}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium tracking-wide text-stone-500 uppercase">Live preview</p>
        <div className="overflow-hidden rounded-xl border border-stone-200 shadow-sm">
          <div className="flex items-center gap-1.5 border-b border-stone-200 bg-stone-100 px-3 py-2">
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
          </div>
          <div style={themeStyle(theme)} className="max-h-[640px] overflow-y-auto">
            <GalleryCover theme={theme} title={title} subtitle={subtitle} coverUrl={coverUrl} brand={brand} logoUrl={logoUrl} compact />
            <div className="border-y px-4 py-2 text-[0.55rem] tracking-[0.2em] uppercase" style={{ borderColor: "var(--g-border)" }}>
              <span className="border-b border-current pb-0.5">Proofs</span>
              <span className="g-muted ml-4">Edited</span>
              <span className="g-muted ml-4">♥ Favorites</span>
              <span className="float-right rounded-sm px-2 py-0.5 text-white" style={{ backgroundColor: "var(--g-accent)" }}>
                Submit
              </span>
            </div>
            <div className="p-4">
              <PhotoGrid photos={placeholder} theme={theme} compact />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      {children}
    </div>
  );
}

function Options<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: Record<string, string> }) {
  return (
    <div className="space-y-1.5">
      {Object.entries(options).map(([k, label]) => (
        <button
          key={k}
          onClick={() => onChange(k as T)}
          className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm ${value === k ? "border-stone-900 bg-white" : "border-stone-200 bg-white/50 text-stone-600"}`}
        >
          <span className={`h-3 w-3 rounded-full border ${value === k ? "border-4 border-stone-900" : "border-stone-300"}`} />
          {label}
        </button>
      ))}
    </div>
  );
}
