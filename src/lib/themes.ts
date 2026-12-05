/**
 * Per-gallery look & feel. Everything the photographer can customise for a client gallery
 * lives here so the admin preview and the client page render from the same source.
 */

export type ThemePreset = "classic" | "ivory" | "noir" | "blush" | "sage" | "slate";
export type FontPairing = "editorial" | "modern" | "romantic" | "minimal";
export type CoverLayout = "full" | "split" | "framed" | "minimal";
export type GridStyle = "masonry" | "square" | "rows";
export type GridSpacing = "tight" | "regular" | "airy";

export type GalleryTheme = {
  preset: ThemePreset;
  fonts: FontPairing;
  accent: string | null;
  cover: CoverLayout;
  grid: GridStyle;
  spacing: GridSpacing;
  columns: 2 | 3 | 4;
  coverFocus: "center" | "top" | "bottom";
};

export const DEFAULT_THEME: GalleryTheme = {
  preset: "classic",
  fonts: "editorial",
  accent: null,
  cover: "full",
  grid: "masonry",
  spacing: "regular",
  columns: 3,
  coverFocus: "center",
};

export function resolveTheme(t: Partial<GalleryTheme> | null | undefined): GalleryTheme {
  return { ...DEFAULT_THEME, ...(t ?? {}) };
}

type Palette = { bg: string; fg: string; muted: string; surface: string; border: string; accent: string };

export const PRESETS: Record<ThemePreset, { label: string; palette: Palette }> = {
  classic: {
    label: "Classic White",
    palette: { bg: "#ffffff", fg: "#1a1a1a", muted: "#6b6b6b", surface: "#f5f5f4", border: "#e7e5e4", accent: "#1a1a1a" },
  },
  ivory: {
    label: "Warm Ivory",
    palette: { bg: "#f8f4ee", fg: "#2b2620", muted: "#7a7064", surface: "#efe8dd", border: "#e2d8c9", accent: "#9a7b56" },
  },
  noir: {
    label: "Noir",
    palette: { bg: "#0e0e0e", fg: "#f2f2f2", muted: "#9a9a9a", surface: "#1a1a1a", border: "#2a2a2a", accent: "#c9a96e" },
  },
  blush: {
    label: "Blush",
    palette: { bg: "#fbf3f1", fg: "#3a2a2a", muted: "#8a7070", surface: "#f4e4e0", border: "#ecd6d0", accent: "#b9776e" },
  },
  sage: {
    label: "Sage",
    palette: { bg: "#f2f4ef", fg: "#25302a", muted: "#6c776f", surface: "#e5eae0", border: "#d6ddd0", accent: "#5f7a62" },
  },
  slate: {
    label: "Slate",
    palette: { bg: "#1f2328", fg: "#eef0f2", muted: "#a0a8b0", surface: "#2a2f35", border: "#363c43", accent: "#9fb6cc" },
  },
};

export const FONT_PAIRINGS: Record<FontPairing, { label: string; heading: string; body: string }> = {
  editorial: { label: "Editorial (Cormorant + Jost)", heading: "var(--font-cormorant)", body: "var(--font-jost)" },
  modern: { label: "Modern (Manrope)", heading: "var(--font-manrope)", body: "var(--font-manrope)" },
  romantic: { label: "Romantic (Playfair + Jost)", heading: "var(--font-playfair)", body: "var(--font-jost)" },
  minimal: { label: "Minimal (Jost)", heading: "var(--font-jost)", body: "var(--font-jost)" },
};

export const COVER_LAYOUTS: Record<CoverLayout, string> = {
  full: "Full screen image",
  split: "Split — image + title",
  framed: "Framed image",
  minimal: "Title only",
};

export const GRID_STYLES: Record<GridStyle, string> = {
  masonry: "Masonry (natural ratios)",
  square: "Uniform squares",
  rows: "Justified rows",
};

export const SPACING_PX: Record<GridSpacing, number> = { tight: 4, regular: 12, airy: 28 };

/** CSS custom properties applied to the gallery wrapper. */
export function themeStyle(theme: GalleryTheme): React.CSSProperties {
  const p = PRESETS[theme.preset]?.palette ?? PRESETS.classic.palette;
  const f = FONT_PAIRINGS[theme.fonts] ?? FONT_PAIRINGS.editorial;
  return {
    "--g-bg": p.bg,
    "--g-fg": p.fg,
    "--g-muted": p.muted,
    "--g-surface": p.surface,
    "--g-border": p.border,
    "--g-accent": theme.accent || p.accent,
    "--g-heading": f.heading,
    "--g-body": f.body,
    "--g-gap": `${SPACING_PX[theme.spacing] ?? 12}px`,
    backgroundColor: p.bg,
    color: p.fg,
    fontFamily: f.body,
  } as React.CSSProperties;
}
