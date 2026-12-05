import Link from "next/link";
import { count, desc, eq, isNotNull } from "drizzle-orm";
import { db, bookings, galleries, galleryVisitors } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

export default async function Dashboard() {
  await requireAdmin();
  const [[g], [b], submissions, newBookings] = await Promise.all([
    db.select({ n: count() }).from(galleries),
    db.select({ n: count() }).from(bookings).where(eq(bookings.status, "new")),
    db
      .select({
        visitorEmail: galleryVisitors.email,
        visitorName: galleryVisitors.name,
        submittedAt: galleryVisitors.submittedAt,
        galleryId: galleries.id,
        galleryTitle: galleries.title,
      })
      .from(galleryVisitors)
      .innerJoin(galleries, eq(galleries.id, galleryVisitors.galleryId))
      .where(isNotNull(galleryVisitors.submittedAt))
      .orderBy(desc(galleryVisitors.submittedAt))
      .limit(8),
    db.select().from(bookings).where(eq(bookings.status, "new")).orderBy(desc(bookings.createdAt)).limit(6),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl">Welcome back</h1>
        <Link href="/admin/galleries/new" className="a-btn">
          + New client gallery
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Galleries" value={g.n} href="/admin/galleries" />
        <Stat label="New booking requests" value={b.n} href="/admin/bookings" />
        <Stat label="Selections received" value={submissions.length} href="/admin/galleries" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="a-card p-5">
          <h2 className="font-medium">Latest client selections</h2>
          {submissions.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500">When a client submits their favorites, it shows up here.</p>
          ) : (
            <ul className="mt-3 divide-y divide-stone-100">
              {submissions.map((s, i) => (
                <li key={i} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-medium">{s.visitorName || s.visitorEmail}</p>
                    <p className="text-stone-500">{s.galleryTitle}</p>
                  </div>
                  <Link href={`/admin/galleries/${s.galleryId}?tab=selections`} className="text-stone-600 underline-offset-2 hover:underline">
                    View →
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="a-card p-5">
          <h2 className="font-medium">New booking requests</h2>
          {newBookings.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500">No new requests.</p>
          ) : (
            <ul className="mt-3 divide-y divide-stone-100">
              {newBookings.map((bk) => (
                <li key={bk.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-medium">{bk.name}</p>
                    <p className="text-stone-500">
                      {bk.sessionType || "Session"} {bk.preferredDate ? `· ${formatDate(bk.preferredDate)}` : ""}
                    </p>
                  </div>
                  <Link href="/admin/bookings" className="text-stone-600 hover:underline">
                    Review →
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="a-card block p-5 transition hover:shadow-sm">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 font-serif text-4xl">{value}</p>
    </Link>
  );
}
