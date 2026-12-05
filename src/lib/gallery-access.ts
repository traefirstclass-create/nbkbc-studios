import "server-only";
import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { db, galleries, galleryVisitors } from "@/db";
import { galleryAccessCookie, verifyToken, visitorCookie } from "./session";
import { isAdmin } from "./auth";

export async function getGalleryBySlug(slug: string) {
  const [g] = await db.select().from(galleries).where(eq(galleries.slug, slug));
  return g ?? null;
}

/** Can the current request view this gallery? (published + password cookie, or admin) */
export async function canViewGallery(g: { id: string; status: string; password: string | null }) {
  if (await isAdmin()) return { visible: true, unlocked: true };
  if (g.status !== "published") return { visible: false, unlocked: false };
  if (!g.password) return { visible: true, unlocked: true };
  const token = (await cookies()).get(galleryAccessCookie(g.id))?.value;
  const payload = await verifyToken<{ gid?: string }>(token);
  return { visible: true, unlocked: payload?.gid === g.id };
}

export async function getCurrentVisitor(galleryId: string) {
  const token = (await cookies()).get(visitorCookie(galleryId))?.value;
  const payload = await verifyToken<{ vid?: string; gid?: string }>(token);
  if (!payload?.vid || payload.gid !== galleryId) return null;
  const [v] = await db
    .select()
    .from(galleryVisitors)
    .where(and(eq(galleryVisitors.id, payload.vid), eq(galleryVisitors.galleryId, galleryId)));
  return v ?? null;
}
