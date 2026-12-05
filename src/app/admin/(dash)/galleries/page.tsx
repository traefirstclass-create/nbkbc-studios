/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { count, desc, sql } from "drizzle-orm";
import { db, galleries, galleryVisitors, photos } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

export default async function GalleriesPage() {
  await requireAdmin();
  const rows = await db
    .select({
      id: galleries.id,
      title: galleries.title,
      slug: galleries.slug,
      status: galleries.status,
      clientName: galleries.clientName,
      eventDate: galleries.eventDate,
      photoCount: sql<number>`(select count(*) from ${photos} where ${photos.galleryId} = ${galleries.id})`.mapWith(Number),
      cover: sql<string | null>`coalesce(
        (select ${photos.thumbUrl} from ${photos} where ${photos.id} = ${galleries.coverPhotoId}),
        (select ${photos.thumbUrl} from ${photos} where ${photos.galleryId} = ${galleries.id} order by ${photos.sortOrder} limit 1)
      )`,
    })
    .from(galleries)
    .orderBy(desc(galleries.createdAt));

  const submitted = await db
    .select({ galleryId: galleryVisitors.galleryId, n: count() })
    .from(galleryVisitors)
    .where(sql`${galleryVisitors.submittedAt} is not null`)
    .groupBy(galleryVisitors.galleryId);
  const subMap = new Map(submitted.map((s) => [s.galleryId, s.n]));

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-3xl">Client galleries</h1>
        <Link href="/admin/galleries/new" className="a-btn">
          + New gallery
        </Link>
      </div>
      {rows.length === 0 ? (
        <div className="a-card p-12 text-center">
          <p className="font-serif text-2xl">No galleries yet</p>
          <p className="mt-2 text-sm text-stone-500">Create your first client gallery to start uploading proofs.</p>
          <Link href="/admin/galleries/new" className="a-btn mt-5">
            Create gallery
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((g) => (
            <Link key={g.id} href={`/admin/galleries/${g.id}`} className="a-card group overflow-hidden transition hover:shadow-md">
              <div className="aspect-[3/2] bg-stone-100">
                {g.cover ? <img src={g.cover} alt="" className="h-full w-full object-cover" /> : null}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium">{g.title}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[0.7rem] font-medium ${
                      g.status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {g.status === "published" ? "Live" : "Draft"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-stone-500">
                  {[g.clientName, g.eventDate ? formatDate(g.eventDate) : null].filter(Boolean).join(" · ") || "—"}
                </p>
                <p className="mt-2 text-xs text-stone-500">
                  {g.photoCount} photos
                  {subMap.get(g.id) ? <span className="ml-2 font-medium text-amber-700">♥ {subMap.get(g.id)} selection(s) received</span> : null}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
