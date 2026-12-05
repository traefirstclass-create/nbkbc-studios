import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db, galleries, photos, collections, siteSettings, packages, type SiteSettings } from "@/db";
import { demoPortfolioGallery, demoPortfolioItems } from "./demo-portfolio";

/** Public (cached) reads. Admin mutations call updateTag() with these tags. */
export const TAGS = {
  settings: "settings",
  portfolio: "portfolio",
  packages: "packages",
} as const;

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  businessName: "NBKBC Studios",
  tagline: "Photography",
  logoUrl: null,
  heroImageUrl: null,
  heroHeadline: "Moments, beautifully kept.",
  aboutTitle: "About",
  aboutText: "",
  aboutImageUrl: null,
  email: null,
  phone: null,
  location: null,
  instagram: null,
  accentColor: "#1a1a1a",
  updatedAt: new Date(0),
};

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("hours");
  try {
    const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1));
    return row ?? DEFAULT_SETTINGS;
  } catch (err) {
    console.error("getSettings failed; using defaults", err);
    return DEFAULT_SETTINGS;
  }
}

export type PortfolioItem = {
  id: string;
  slug: string;
  title: string;
  category: string | null;
  eventDate: string | null;
  cover: { url: string; width: number; height: number } | null;
};

export async function getPortfolio(): Promise<PortfolioItem[]> {
  "use cache";
  cacheTag(TAGS.portfolio);
  cacheLife("hours");
  try {
    const rows = await db
      .select()
      .from(galleries)
      .where(and(eq(galleries.showOnPortfolio, true), eq(galleries.status, "published")))
      .orderBy(desc(galleries.eventDate), desc(galleries.createdAt));
    // No featured galleries yet → show the demo portfolio.
    if (rows.length === 0) return demoPortfolioItems();

    const coverIds = rows.map((g) => g.coverPhotoId).filter((x): x is string => !!x);
    const coverRows = coverIds.length
      ? await db.select().from(photos).where(inArray(photos.id, coverIds))
      : [];
    const firstPhotos = await db
      .select()
      .from(photos)
      .where(inArray(photos.galleryId, rows.map((g) => g.id)))
      .orderBy(asc(photos.sortOrder), asc(photos.createdAt));

    return rows.map((g) => {
      const p = coverRows.find((c) => c.id === g.coverPhotoId) ?? firstPhotos.find((f) => f.galleryId === g.id);
      return {
        id: g.id,
        slug: g.slug,
        title: g.title,
        category: g.portfolioCategory,
        eventDate: g.eventDate,
        cover: p ? { url: p.webUrl, width: p.width, height: p.height } : null,
      };
    });
  } catch (err) {
    console.error("getPortfolio failed; showing demo portfolio", err);
    return demoPortfolioItems();
  }
}

export async function getPortfolioGallery(slug: string) {
  "use cache";
  cacheTag(TAGS.portfolio);
  cacheLife("hours");
  try {
    const [g] = await db
      .select()
      .from(galleries)
      .where(and(eq(galleries.slug, slug), eq(galleries.showOnPortfolio, true), eq(galleries.status, "published")));
    if (!g) {
      // Demo galleries are only reachable while no real gallery is featured.
      const featured = await db
        .select({ id: galleries.id })
        .from(galleries)
        .where(and(eq(galleries.showOnPortfolio, true), eq(galleries.status, "published")))
        .limit(1);
      return featured.length ? null : demoPortfolioGallery(slug);
    }
    // Portfolio shows only "edited" + "other" collections — never raw proofs.
    const cols = await db
      .select()
      .from(collections)
      .where(and(eq(collections.galleryId, g.id), eq(collections.hidden, false)));
    const visible = cols.filter((c) => c.kind !== "proofs").map((c) => c.id);
    const list = visible.length
      ? await db
          .select()
          .from(photos)
          .where(inArray(photos.collectionId, visible))
          .orderBy(asc(photos.sortOrder), asc(photos.createdAt))
      : [];
    return {
      title: g.title,
      category: g.portfolioCategory,
      eventDate: g.eventDate,
      photos: list.map((p) => ({ id: p.id, url: p.webUrl, thumb: p.thumbUrl, width: p.width, height: p.height })),
    };
  } catch (err) {
    console.error("getPortfolioGallery failed; trying demo portfolio", err);
    return demoPortfolioGallery(slug);
  }
}

export async function getActivePackages() {
  "use cache";
  cacheTag(TAGS.packages);
  cacheLife("hours");
  try {
    return await db
      .select()
      .from(packages)
      .where(eq(packages.active, true))
      .orderBy(asc(packages.sortOrder), asc(packages.name));
  } catch (err) {
    console.error("getActivePackages failed", err);
    return [];
  }
}
