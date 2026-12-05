import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db, collections, favorites, galleries, galleryVisitors, photos } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { resolveTheme } from "@/lib/themes";
import { formatDate } from "@/lib/utils";
import { PhotosManager } from "./photos-manager";
import { DesignEditor } from "./design-editor";
import { SettingsForm } from "./settings-form";
import { Selections } from "./selections";
import { ShareBar } from "./share-bar";

const TABS = [
  { id: "photos", label: "Photos" },
  { id: "design", label: "Design" },
  { id: "settings", label: "Settings" },
  { id: "selections", label: "Client selections" },
] as const;

export default async function GalleryEditorPage({ params, searchParams }: PageProps<"/admin/galleries/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const tab = (typeof sp.tab === "string" ? sp.tab : "photos") as (typeof TABS)[number]["id"];

  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [gallery] = await db.select().from(galleries).where(eq(galleries.id, id));
  if (!gallery) notFound();

  const [cols, list, visitors, settings] = await Promise.all([
    db.select().from(collections).where(eq(collections.galleryId, id)).orderBy(asc(collections.sortOrder)),
    db.select().from(photos).where(eq(photos.galleryId, id)).orderBy(asc(photos.sortOrder), asc(photos.filename)),
    db.select().from(galleryVisitors).where(eq(galleryVisitors.galleryId, id)).orderBy(desc(galleryVisitors.submittedAt)),
    getSettings(),
  ]);
  const favs = visitors.length
    ? await db.select().from(favorites).where(inArray(favorites.visitorId, visitors.map((v) => v.id)))
    : [];
  const submittedCount = visitors.filter((v) => v.submittedAt).length;

  const photoView = list.map((p) => ({
    id: p.id,
    collectionId: p.collectionId,
    thumb: p.thumbUrl,
    web: p.webUrl,
    filename: p.filename,
    width: p.width,
    height: p.height,
  }));

  return (
    <div>
      <Link href="/admin/galleries" className="text-sm text-stone-500 hover:text-stone-900">
        ← Galleries
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl">{gallery.title}</h1>
          <p className="mt-1 text-sm text-stone-500">
            {[gallery.clientName, gallery.eventDate ? formatDate(gallery.eventDate) : null, `${list.length} photos`]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <ShareBar galleryId={gallery.id} slug={gallery.slug} status={gallery.status} password={gallery.password} />
      </div>

      <nav className="mt-6 flex gap-1 border-b border-stone-200 text-sm">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/admin/galleries/${id}?tab=${t.id}`}
            scroll={false}
            className={`-mb-px border-b-2 px-4 py-2.5 ${tab === t.id ? "border-stone-900 font-medium" : "border-transparent text-stone-500 hover:text-stone-900"}`}
          >
            {t.label}
            {t.id === "selections" && submittedCount ? (
              <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[0.7rem] text-amber-800">{submittedCount}</span>
            ) : null}
          </Link>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "photos" ? (
          <PhotosManager
            galleryId={id}
            coverPhotoId={gallery.coverPhotoId}
            collections={cols.map((c) => ({ id: c.id, name: c.name, kind: c.kind, hidden: c.hidden }))}
            photos={photoView}
          />
        ) : null}
        {tab === "design" ? (
          <DesignEditor
            galleryId={id}
            initial={resolveTheme(gallery.theme)}
            title={gallery.title}
            subtitle={gallery.eventDate ? formatDate(gallery.eventDate) : ""}
            coverUrl={(list.find((p) => p.id === gallery.coverPhotoId) ?? list[0])?.webUrl ?? null}
            brand={settings.businessName}
            logoUrl={settings.logoUrl}
            samplePhotos={photoView.slice(0, 9)}
          />
        ) : null}
        {tab === "settings" ? <SettingsForm gallery={gallery} /> : null}
        {tab === "selections" ? (
          <Selections
            visitors={visitors.map((v) => ({
              id: v.id,
              email: v.email,
              name: v.name,
              submittedAt: v.submittedAt?.toISOString() ?? null,
              submitNote: v.submitNote,
            }))}
            favorites={favs.map((f) => ({ visitorId: f.visitorId, photoId: f.photoId, note: f.note }))}
            photos={photoView}
            collections={cols.map((c) => ({ id: c.id, name: c.name }))}
            galleryId={id}
          />
        ) : null}
      </div>
    </div>
  );
}
