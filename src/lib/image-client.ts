"use client";

import { upload } from "@vercel/blob/client";

/**
 * Browser-side helpers: we generate a web-size and thumbnail version of each photo before upload
 * so galleries load fast without paying for server-side image optimisation on every proof.
 *
 * NOTE: A future Google Drive import can produce the same three URLs + dimensions and call the
 * same `addPhoto` server action — nothing else in the gallery needs to change.
 */

async function resize(file: File, maxEdge: number, quality: number): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob>((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Could not encode image"))), "image/jpeg", quality),
  );
  return { blob, width, height };
}

export async function getDimensions(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const dims = { width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return dims;
}

const base = (name: string) => name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-");

export async function uploadPhotoVariants(file: File, folder: string) {
  const dims = await getDimensions(file);
  const [web, thumb] = await Promise.all([resize(file, 2400, 0.86), resize(file, 900, 0.8)]);
  const stem = `${folder}/${base(file.name)}`;
  const [o, w, t] = await Promise.all([
    upload(`${stem}-original${file.name.match(/\.[^.]+$/)?.[0] ?? ".jpg"}`, file, {
      access: "public",
      handleUploadUrl: "/api/upload",
      multipart: file.size > 8 * 1024 * 1024,
    }),
    upload(`${stem}-web.jpg`, web.blob, { access: "public", handleUploadUrl: "/api/upload" }),
    upload(`${stem}-thumb.jpg`, thumb.blob, { access: "public", handleUploadUrl: "/api/upload" }),
  ]);
  return {
    filename: file.name,
    originalUrl: o.url,
    webUrl: w.url,
    thumbUrl: t.url,
    width: dims.width,
    height: dims.height,
  };
}

/** Single asset (logo, hero image). SVGs are uploaded untouched; rasters are capped at 2800px. */
export async function uploadSiteAsset(file: File) {
  if (file.type === "image/svg+xml") {
    const r = await upload(`site/${base(file.name)}.svg`, file, { access: "public", handleUploadUrl: "/api/upload" });
    return r.url;
  }
  const isPng = file.type === "image/png";
  const { blob } = isPng ? { blob: file as Blob } : await resize(file, 2800, 0.88);
  const r = await upload(`site/${base(file.name)}.${isPng ? "png" : "jpg"}`, blob, {
    access: "public",
    handleUploadUrl: "/api/upload",
  });
  return r.url;
}
