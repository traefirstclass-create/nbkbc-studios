"use server";

import { cookies } from "next/headers";
import { and, count, eq } from "drizzle-orm";
import { z } from "zod";
import { db, favorites, galleries, galleryVisitors, photos } from "@/db";
import { canViewGallery, getCurrentVisitor } from "@/lib/gallery-access";
import { galleryAccessCookie, signToken, visitorCookie } from "@/lib/session";

const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 90,
};

async function loadGallery(galleryId: string) {
  const [g] = await db.select().from(galleries).where(eq(galleries.id, galleryId));
  if (!g) throw new Error("Gallery not found");
  const access = await canViewGallery(g);
  if (!access.visible || !access.unlocked) throw new Error("You don't have access to this gallery");
  return g;
}

export async function unlockGallery(slug: string, password: string): Promise<{ ok: boolean; error?: string }> {
  const [g] = await db.select().from(galleries).where(eq(galleries.slug, slug));
  if (!g || g.status !== "published") return { ok: false, error: "Gallery not found" };
  if (!g.password || g.password !== password.trim()) return { ok: false, error: "That password isn't right — please try again." };
  (await cookies()).set(galleryAccessCookie(g.id), await signToken({ gid: g.id }, "90d"), cookieOpts);
  return { ok: true };
}

const visitorSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  name: z.string().trim().max(120).optional(),
});

export async function identifyVisitor(galleryId: string, input: { email: string; name?: string }) {
  await loadGallery(galleryId);
  const parsed = visitorSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Please enter a valid email address." };

  const [v] = await db
    .insert(galleryVisitors)
    .values({ galleryId, email: parsed.data.email, name: parsed.data.name || null })
    .onConflictDoUpdate({
      target: [galleryVisitors.galleryId, galleryVisitors.email],
      set: parsed.data.name ? { name: parsed.data.name } : { email: parsed.data.email },
    })
    .returning();

  (await cookies()).set(visitorCookie(galleryId), await signToken({ vid: v.id, gid: galleryId }, "90d"), cookieOpts);

  const favs = await db.select().from(favorites).where(eq(favorites.visitorId, v.id));
  return {
    ok: true as const,
    visitor: { id: v.id, email: v.email, name: v.name, submittedAt: v.submittedAt?.toISOString() ?? null },
    favorites: favs.map((f) => ({ photoId: f.photoId, note: f.note })),
  };
}

export async function toggleFavorite(galleryId: string, photoId: string) {
  const g = await loadGallery(galleryId);
  if (!g.allowFavorites) return { ok: false as const, error: "Favorites are turned off for this gallery." };
  const visitor = await getCurrentVisitor(galleryId);
  if (!visitor) return { ok: false as const, error: "needs-email" };

  const [photo] = await db
    .select({ id: photos.id })
    .from(photos)
    .where(and(eq(photos.id, photoId), eq(photos.galleryId, galleryId)));
  if (!photo) return { ok: false as const, error: "Photo not found" };

  const existing = await db
    .select()
    .from(favorites)
    .where(and(eq(favorites.visitorId, visitor.id), eq(favorites.photoId, photoId)));

  if (existing.length) {
    await db.delete(favorites).where(and(eq(favorites.visitorId, visitor.id), eq(favorites.photoId, photoId)));
    return { ok: true as const, favorited: false };
  }

  if (g.selectionLimit) {
    const [{ n }] = await db.select({ n: count() }).from(favorites).where(eq(favorites.visitorId, visitor.id));
    if (n >= g.selectionLimit) {
      return {
        ok: false as const,
        error: `You've reached your limit of ${g.selectionLimit} selections. Remove one to choose another.`,
      };
    }
  }

  await db.insert(favorites).values({ visitorId: visitor.id, photoId }).onConflictDoNothing();
  return { ok: true as const, favorited: true };
}

export async function saveFavoriteNote(galleryId: string, photoId: string, note: string) {
  await loadGallery(galleryId);
  const visitor = await getCurrentVisitor(galleryId);
  if (!visitor) return { ok: false as const, error: "needs-email" };
  await db
    .update(favorites)
    .set({ note: note.trim().slice(0, 1000) || null })
    .where(and(eq(favorites.visitorId, visitor.id), eq(favorites.photoId, photoId)));
  return { ok: true as const };
}

export async function submitSelections(galleryId: string, note: string) {
  await loadGallery(galleryId);
  const visitor = await getCurrentVisitor(galleryId);
  if (!visitor) return { ok: false as const, error: "needs-email" };
  const [{ n }] = await db.select({ n: count() }).from(favorites).where(eq(favorites.visitorId, visitor.id));
  if (n === 0) return { ok: false as const, error: "Heart at least one photo before submitting." };
  const now = new Date();
  await db
    .update(galleryVisitors)
    .set({ submittedAt: now, submitNote: note.trim().slice(0, 2000) || null })
    .where(eq(galleryVisitors.id, visitor.id));
  return { ok: true as const, submittedAt: now.toISOString() };
}

export async function signOutVisitor(galleryId: string) {
  (await cookies()).delete(visitorCookie(galleryId));
  return { ok: true };
}
