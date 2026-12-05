"use client";

import { useState, useTransition } from "react";
import { setGalleryStatus } from "@/app/admin/actions";

export function ShareBar({ galleryId, slug, status, password }: { galleryId: string; slug: string; status: "draft" | "published"; password: string | null }) {
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const shareText = () =>
    `Your gallery is ready! ${window.location.origin}/g/${slug}${password ? `\nPassword: ${password}` : ""}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={`/g/${slug}`} target="_blank" className="a-btn a-btn-outline">
        Preview as client ↗
      </a>
      <button
        className="a-btn a-btn-outline"
        onClick={async () => {
          await navigator.clipboard.writeText(shareText());
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? "Copied ✓" : "Copy client link"}
      </button>
      <button
        className={`a-btn ${status === "published" ? "a-btn-outline" : ""}`}
        disabled={pending}
        onClick={() => start(() => setGalleryStatus(galleryId, status === "published" ? "draft" : "published"))}
      >
        {status === "published" ? "Unpublish" : "Publish gallery"}
      </button>
    </div>
  );
}
