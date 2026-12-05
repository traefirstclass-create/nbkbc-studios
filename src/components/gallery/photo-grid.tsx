/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import type { GalleryTheme } from "@/lib/themes";

export type GridPhoto = { id: string; thumb: string; width: number; height: number; alt?: string };

type Props<T extends GridPhoto> = {
  photos: T[];
  theme: Pick<GalleryTheme, "grid" | "columns">;
  onOpen?: (index: number) => void;
  renderOverlay?: (photo: T, index: number) => ReactNode;
  /** Row height for the justified "rows" layout */
  rowHeight?: number;
  compact?: boolean;
};

const COLS: Record<number, string> = {
  2: "columns-1 sm:columns-2",
  3: "columns-2 md:columns-3",
  4: "columns-2 md:columns-3 lg:columns-4",
};
const GRID_COLS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
};

export function PhotoGrid<T extends GridPhoto>({ photos, theme, onOpen, renderOverlay, rowHeight = 280, compact }: Props<T>) {
  const tile = (p: T, i: number, img: ReactNode) => (
    <div key={p.id} className="group relative overflow-hidden">
      <button
        type="button"
        onClick={() => onOpen?.(i)}
        className="block h-full w-full cursor-zoom-in"
        aria-label={`Open photo ${i + 1}`}
      >
        {img}
      </button>
      {renderOverlay?.(p, i)}
    </div>
  );

  if (theme.grid === "square") {
    return (
      <div className={`grid ${compact ? "grid-cols-3" : GRID_COLS[theme.columns] ?? GRID_COLS[3]}`} style={{ gap: "var(--g-gap)" }}>
        {photos.map((p, i) =>
          tile(
            p,
            i,
            <img
              src={p.thumb}
              alt={p.alt ?? ""}
              loading="lazy"
              className="aspect-square h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
            />,
          ),
        )}
      </div>
    );
  }

  if (theme.grid === "rows") {
    const rh = compact ? 70 : rowHeight;
    return (
      <div className="flex flex-wrap" style={{ gap: "var(--g-gap)" }}>
        {photos.map((p, i) => {
          const ratio = p.width / p.height || 1;
          return (
            <div key={p.id} style={{ flexGrow: ratio, flexBasis: ratio * rh }} className="relative">
              <div style={{ paddingBottom: `${100 / ratio}%` }} />
              <div className="absolute inset-0">
                {tile(
                  p,
                  i,
                  <img src={p.thumb} alt={p.alt ?? ""} loading="lazy" className="h-full w-full object-cover" />,
                )}
              </div>
            </div>
          );
        })}
        <div style={{ flexGrow: 10 }} />
      </div>
    );
  }

  return (
    <div className={`g-masonry ${compact ? "columns-3" : COLS[theme.columns] ?? COLS[3]}`}>
      {photos.map((p, i) =>
        tile(
          p,
          i,
          <img
            src={p.thumb}
            alt={p.alt ?? ""}
            loading="lazy"
            width={p.width}
            height={p.height}
            className="h-auto w-full transition duration-500 group-hover:scale-[1.02]"
          />,
        ),
      )}
    </div>
  );
}
