"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { and, eq, inArray, max, ne } from "drizzle-orm";
import { del } from "@vercel/blob";
import { z } from "zod";
import { db, bookings, collections, galleries, packages, photos, siteSettings } from "@/db";
import { checkAdminPassword, createAdminSession, destroyAdminSession, requireAdmin } from "@/lib/auth";
import { TAGS } from "@/lib/data";
import type { GalleryTheme } from "@/lib/themes";
import { optStr, slugify, str } from "@/lib/utils";

/* ------------------------------------------------------------------ auth */

export async function login(_prev: { error?: string } | undefined, form: FormData) {
  const password = str(form, "password");
  if (!checkAdminPassword(password)) return { error: "Incorrect password." };
  await createAdminSession();
  redirect("/admin");
}

export async function logout() {
  await destroyAdminSession();
  redirect("/admin/login");
}

/* ------------------------------------------------------------- galleries */

async function uniqueSlug(base: string, excludeId?: string) {
  const root = slugify(base) || "gallery";
  let candidate = root;
  for (let i = 2; i < 200; i++) {
    const rows = await db
      .select({ id: galleries.id })
      .from(galleries)
      .where(excludeId ? and(eq(galleries.slug, candidate), ne(galleries.id, excludeId)) : eq(galleries.slug, candidate));
    if (rows.length === 0) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${crypto.randomUUID().slice(0, 6)}`;
}

export async function createGallery(form: FormData) {
  await requireAdmin();
  const title = str(form, "title");
  if (!title) return;
  const slug = await uniqueSlug(title);
  const [g] = await db
    .insert(galleries)
    .values({
      title,
      slug,
      clientName: optStr(form, "clientName"),
      clientEmail: optStr(form, "clientEmail"),
      eventDate: optStr(form, "eventDate"),
      password: optStr(form, "password"),
      selectionLimit: Number(str(form, "selectionLimit")) || null,
    })
    .returning();
  await db.insert(collections).values([
    { galleryId: g.id, name: "Proofs", kind: "proofs", sortOrder: 0 },
    { galleryId: g.id, name: "Edited", kind: "edited", sortOrder: 1 },
  ]);
  redirect(`/admin/galleries/${g.id}`);
}

const settingsSchema = z.object({
  title: z.string().trim().min(1),
  slug: z.string().trim().min(1),
  clientName: z.string().trim().nullable(),
  clientEmail: z.string().trim().nullable(),
  eventDate: z.string().trim().nullable(),
  password: z.string().trim().nullable(),
  status: z.enum(["draft", "published"]),
  welcomeMessage: z.string().trim().nullable(),
  allowDownloads: z.boolean(),
  allowFavorites: z.boolean(),
  selectionLimit: z.number().int().positive().nullable(),
  showOnPortfolio: z.boolean(),
  portfolioCategory: z.string().trim().nullable(),
});

export async function updateGallerySettings(id: string, form: FormData) {
  await requireAdmin();
  const parsed = settingsSchema.safeParse({
    title: str(form, "title"),
    slug: str(form, "slug"),
    clientName: optStr(form, "clientName"),
    clientEmail: optStr(form, "clientEmail"),
    eventDate: optStr(form, "eventDate"),
    password: optStr(form, "password"),
    status: str(form, "status") === "published" ? "published" : "draft",
    welcomeMessage: optStr(form, "welcomeMessage"),
    allowDownloads: form.get("allowDownloads") === "on",
    allowFavorites: form.get("allowFavorites") === "on",
    selectionLimit: Number(str(form, "selectionLimit")) || null,
    showOnPortfolio: form.get("showOnPortfolio") === "on",
    portfolioCategory: optStr(form, "portfolioCategory"),
  });
  if (!parsed.success) return { ok: false, error: "Please check the form — title and link are required." };
  const slug = await uniqueSlug(parsed.data.slug, id);
  await db
    .update(galleries)
    .set({ ...parsed.data, slug, updatedAt: new Date() })
    .where(eq(galleries.id, id));
  updateTag(TAGS.portfolio);
  refresh();
  return { ok: true, slug };
}

export async function updateGalleryTheme(id: string, theme: GalleryTheme) {
  await requireAdmin();
  await db.update(galleries).set({ theme, updatedAt: new Date() }).where(eq(galleries.id, id));
  refresh();
  return { ok: true };
}

export async function setGalleryStatus(id: string, status: "draft" | "published") {
  await requireAdmin();
  await db.update(galleries).set({ status, updatedAt: new Date() }).where(eq(galleries.id, id));
  updateTag(TAGS.portfolio);
  refresh();
}

async function deleteBlobsFor(rows: { originalUrl: string; webUrl: string; thumbUrl: string }[]) {
  const urls = rows.flatMap((r) => [r.originalUrl, r.webUrl, r.thumbUrl]);
  for (let i = 0; i < urls.length; i += 500) {
    try {
      await del(urls.slice(i, i + 500));
    } catch (err) {
      console.error("Blob delete failed", err);
    }
  }
}

export async function deleteGallery(id: string) {
  await requireAdmin();
  const rows = await db.select().from(photos).where(eq(photos.galleryId, id));
  await deleteBlobsFor(rows);
  await db.delete(galleries).where(eq(galleries.id, id));
  updateTag(TAGS.portfolio);
  redirect("/admin/galleries");
}

/* ---------------------------------------------------------------- photos */

const photoInput = z.object({
  filename: z.string().max(300),
  originalUrl: z.string().url(),
  webUrl: z.string().url(),
  thumbUrl: z.string().url(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export async function addPhoto(galleryId: string, collectionId: string, input: z.infer<typeof photoInput>) {
  await requireAdmin();
  const p = photoInput.parse(input);
  const [col] = await db
    .select()
    .from(collections)
    .where(and(eq(collections.id, collectionId), eq(collections.galleryId, galleryId)));
  if (!col) throw new Error("Collection not found");
  const [{ m }] = await db.select({ m: max(photos.sortOrder) }).from(photos).where(eq(photos.collectionId, collectionId));
  const [row] = await db
    .insert(photos)
    .values({ ...p, galleryId, collectionId, sortOrder: (m ?? 0) + 1 })
    .returning();
  return { id: row.id };
}

/** Called once after a batch upload finishes so the page re-renders with the new photos. */
export async function finishUpload() {
  await requireAdmin();
  updateTag(TAGS.portfolio);
  refresh();
}

export async function deletePhotos(galleryId: string, ids: string[]) {
  await requireAdmin();
  if (!ids.length) return;
  const rows = await db
    .select()
    .from(photos)
    .where(and(eq(photos.galleryId, galleryId), inArray(photos.id, ids)));
  await deleteBlobsFor(rows);
  await db.delete(photos).where(and(eq(photos.galleryId, galleryId), inArray(photos.id, ids)));
  await db
    .update(galleries)
    .set({ coverPhotoId: null })
    .where(and(eq(galleries.id, galleryId), inArray(galleries.coverPhotoId, ids)));
  updateTag(TAGS.portfolio);
  refresh();
}

export async function movePhotos(galleryId: string, ids: string[], collectionId: string) {
  await requireAdmin();
  const [col] = await db
    .select()
    .from(collections)
    .where(and(eq(collections.id, collectionId), eq(collections.galleryId, galleryId)));
  if (!col || !ids.length) return;
  await db
    .update(photos)
    .set({ collectionId })
    .where(and(eq(photos.galleryId, galleryId), inArray(photos.id, ids)));
  updateTag(TAGS.portfolio);
  refresh();
}

export async function setCoverPhoto(galleryId: string, photoId: string) {
  await requireAdmin();
  await db.update(galleries).set({ coverPhotoId: photoId }).where(eq(galleries.id, galleryId));
  updateTag(TAGS.portfolio);
  refresh();
}

export async function sortPhotosByFilename(galleryId: string, collectionId: string) {
  await requireAdmin();
  const rows = await db
    .select({ id: photos.id, filename: photos.filename })
    .from(photos)
    .where(and(eq(photos.galleryId, galleryId), eq(photos.collectionId, collectionId)));
  rows.sort((a, b) => a.filename.localeCompare(b.filename, undefined, { numeric: true }));
  await Promise.all(rows.map((r, i) => db.update(photos).set({ sortOrder: i }).where(eq(photos.id, r.id))));
  refresh();
}

/* ----------------------------------------------------------- collections */

export async function createCollection(galleryId: string, name: string, kind: "proofs" | "edited" | "other") {
  await requireAdmin();
  if (!name.trim()) return;
  const [{ m }] = await db.select({ m: max(collections.sortOrder) }).from(collections).where(eq(collections.galleryId, galleryId));
  await db.insert(collections).values({ galleryId, name: name.trim(), kind, sortOrder: (m ?? 0) + 1 });
  refresh();
}

export async function updateCollection(
  galleryId: string,
  id: string,
  data: { name?: string; hidden?: boolean; kind?: "proofs" | "edited" | "other" },
) {
  await requireAdmin();
  await db
    .update(collections)
    .set(data)
    .where(and(eq(collections.id, id), eq(collections.galleryId, galleryId)));
  updateTag(TAGS.portfolio);
  refresh();
}

export async function deleteCollection(galleryId: string, id: string) {
  await requireAdmin();
  const rows = await db.select().from(photos).where(and(eq(photos.galleryId, galleryId), eq(photos.collectionId, id)));
  await deleteBlobsFor(rows);
  await db.delete(collections).where(and(eq(collections.id, id), eq(collections.galleryId, galleryId)));
  updateTag(TAGS.portfolio);
  refresh();
}

/* ---------------------------------------------------------- site settings */

export async function updateSiteSettings(form: FormData) {
  await requireAdmin();
  const values = {
    businessName: str(form, "businessName") || "NBKBC Studios",
    tagline: str(form, "tagline"),
    heroHeadline: str(form, "heroHeadline"),
    aboutTitle: str(form, "aboutTitle") || "About",
    aboutText: str(form, "aboutText"),
    email: optStr(form, "email"),
    phone: optStr(form, "phone"),
    location: optStr(form, "location"),
    instagram: optStr(form, "instagram")?.replace(/^@/, "") ?? null,
    accentColor: str(form, "accentColor") || "#1a1a1a",
    logoUrl: optStr(form, "logoUrl"),
    heroImageUrl: optStr(form, "heroImageUrl"),
    aboutImageUrl: optStr(form, "aboutImageUrl"),
    updatedAt: new Date(),
  };
  await db.insert(siteSettings).values({ id: 1, ...values }).onConflictDoUpdate({ target: siteSettings.id, set: values });
  updateTag(TAGS.settings);
  refresh();
  return { ok: true };
}

/* --------------------------------------------------------------- packages */

export async function savePackage(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const values = {
    name: str(form, "name"),
    description: str(form, "description"),
    price: str(form, "price"),
    duration: optStr(form, "duration"),
    sortOrder: Number(str(form, "sortOrder")) || 0,
    active: form.get("active") === "on",
  };
  if (!values.name) return;
  if (id) await db.update(packages).set(values).where(eq(packages.id, id));
  else await db.insert(packages).values(values);
  updateTag(TAGS.packages);
  refresh();
}

export async function deletePackage(id: string) {
  await requireAdmin();
  await db.delete(packages).where(eq(packages.id, id));
  updateTag(TAGS.packages);
  refresh();
}

/* --------------------------------------------------------------- bookings */

export async function updateBooking(id: string, form: FormData) {
  await requireAdmin();
  const status = str(form, "status") as "new" | "confirmed" | "completed" | "declined";
  if (!["new", "confirmed", "completed", "declined"].includes(status)) return;
  await db
    .update(bookings)
    .set({ status, adminNotes: optStr(form, "adminNotes") })
    .where(eq(bookings.id, id));
  refresh();
}

export async function deleteBooking(id: string) {
  await requireAdmin();
  await db.delete(bookings).where(eq(bookings.id, id));
  refresh();
}
