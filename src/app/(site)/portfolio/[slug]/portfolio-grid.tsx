"use client";

import { useState } from "react";
import { PhotoGrid } from "@/components/gallery/photo-grid";
import { Lightbox } from "@/components/gallery/lightbox";

type P = { id: string; url: string; thumb: string; width: number; height: number };

export function PortfolioGrid({ photos }: { photos: P[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div style={{ ["--g-gap" as string]: "14px" }}>
      <PhotoGrid photos={photos} theme={{ grid: "masonry", columns: 3 }} onOpen={setOpen} />
      {open !== null ? (
        <Lightbox
          photos={photos.map((p) => ({ id: p.id, src: p.url, width: p.width, height: p.height }))}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </div>
  );
}
