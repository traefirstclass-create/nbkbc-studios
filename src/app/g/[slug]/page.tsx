import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db, collections, favorites, photos } from "@/db";
import { canViewGallery, getCurrentVisitor, getGalleryBySlug } from "@/lib/gallery-access";
import { getSettings } from "@/lib/data";
import { resolveTheme, themeStyle } from "@/lib/themes";
import { isDarkPreset } from "@/lib/brand";
import { formatDate } from "@/lib/utils";
import { ClientGallery } from "./client-gallery";
import { PasswordGate } from "./password-gate";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function GalleryRoute({ params }: PageProps<"/g/[slug]">) {
  return (
    <Suspense fallback={<div className="flex min-h-svh items-center justify-center text-xs tracking-[0.3em] uppercase text-stone-400">Loading gallery…</div>}>
      <GalleryPage params={params} />
    </Suspense>
  );
}

async function GalleryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [gallery, settings] = await Promise.all([getGalleryBySlug(slug), getSettings()]);
  if (!gallery) notFound();

  const access = await canViewGallery(gallery);
  if (!access.visible) notFound();

  const theme = resolveTheme(gallery.theme);

  if (!access.unlocked) {
    return (
      <div style={themeStyle(theme)} className="min-h-svh">
        <PasswordGate slug={gallery.slug} title={gallery.title} brand={settings.businessName} logoUrl={settings.logoUrl}
          onDark={isDarkPreset(theme.preset)}
        />
      </div>
    );
  }

  const cols = await db
    .select()
    .from(collections)
    .where(and(eq(collections.galleryId, gallery.id), eq(collections.hidden, false)))
    .orderBy(asc(collections.sortOrder));
  const colIds = cols.map((c) => c.id);
  const list = colIds.length
    ? await db
        .select()
        .from(photos)
        .where(inArray(photos.collectionId, colIds))
        .orderBy(asc(photos.sortOrder), asc(photos.filename))
    : [];

  const visitor = await getCurrentVisitor(gallery.id);
  const favs = visitor ? await db.select().from(favorites).where(eq(favorites.visitorId, visitor.id)) : [];

  const cover = list.find((p) => p.id === gallery.coverPhotoId) ?? list[0];
  const subtitle = [gallery.eventDate ? formatDate(gallery.eventDate) : null].filter(Boolean).join(" · ");

  return (
    <ClientGallery
      gallery={{
        id: gallery.id,
        title: gallery.title,
        subtitle,
        welcomeMessage: gallery.welcomeMessage,
        allowDownloads: gallery.allowDownloads,
        allowFavorites: gallery.allowFavorites,
        selectionLimit: gallery.selectionLimit,
        coverUrl: cover?.webUrl ?? null,
      }}
      theme={theme}
      brand={{ name: settings.businessName, logoUrl: settings.logoUrl, email: settings.email }}
      collections={cols
        .map((c) => ({
          id: c.id,
          name: c.name,
          kind: c.kind,
          photos: list
            .filter((p) => p.collectionId === c.id)
            .map((p) => ({
              id: p.id,
              thumb: p.thumbUrl,
              web: p.webUrl,
              original: p.originalUrl,
              filename: p.filename,
              width: p.width,
              height: p.height,
            })),
        }))
        .filter((c) => c.photos.length > 0)}
      visitor={
        visitor
          ? { id: visitor.id, email: visitor.email, name: visitor.name, submittedAt: visitor.submittedAt?.toISOString() ?? null }
          : null
      }
      initialFavorites={favs.map((f) => ({ photoId: f.photoId, note: f.note }))}
      isPreview={gallery.status === "draft"}
    />
  );
}
