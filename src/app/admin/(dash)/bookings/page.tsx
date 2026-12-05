import { desc, eq } from "drizzle-orm";
import { db, bookings, packages } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { deleteBooking, updateBooking } from "../../actions";

const STATUS_STYLE: Record<string, string> = {
  new: "bg-amber-100 text-amber-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  completed: "bg-stone-200 text-stone-700",
  declined: "bg-red-100 text-red-700",
};

export default async function BookingsPage() {
  await requireAdmin();
  const rows = await db
    .select({ b: bookings, packageName: packages.name })
    .from(bookings)
    .leftJoin(packages, eq(packages.id, bookings.packageId))
    .orderBy(desc(bookings.createdAt));

  return (
    <div>
      <h1 className="font-serif text-3xl">Booking requests</h1>
      <p className="mt-1 text-sm text-stone-500">Requests from your website’s Book page. Confirming a date blocks it for new requests.</p>
      {rows.length === 0 ? (
        <div className="a-card mt-6 p-10 text-center text-sm text-stone-500">No booking requests yet.</div>
      ) : (
        <div className="mt-6 space-y-4">
          {rows.map(({ b, packageName }) => (
            <article key={b.id} className="a-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{b.name}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[0.7rem] font-medium capitalize ${STATUS_STYLE[b.status]}`}>{b.status}</span>
                  </div>
                  <p className="mt-1 text-sm text-stone-600">
                    <a href={`mailto:${b.email}`} className="hover:underline">
                      {b.email}
                    </a>
                    {b.phone ? (
                      <>
                        {" · "}
                        <a href={`tel:${b.phone}`} className="hover:underline">
                          {b.phone}
                        </a>
                      </>
                    ) : null}
                  </p>
                </div>
                <p className="text-xs text-stone-400">Received {b.createdAt.toLocaleDateString()}</p>
              </div>
              <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
                <Item label="Session" value={b.sessionType} />
                <Item label="Package" value={packageName} />
                <Item label="Date" value={b.preferredDate ? `${formatDate(b.preferredDate)}${b.preferredTime ? ` · ${b.preferredTime}` : ""}` : null} />
                <Item label="Location" value={b.location} />
              </dl>
              {b.message ? <p className="mt-3 rounded-lg bg-stone-50 p-3 text-sm whitespace-pre-line text-stone-700">{b.message}</p> : null}
              <form action={updateBooking.bind(null, b.id)} className="mt-4 flex flex-wrap items-end gap-3 border-t border-stone-100 pt-4">
                <div>
                  <label className="a-label">Status</label>
                  <select name="status" defaultValue={b.status} className="a-input">
                    <option value="new">New</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="declined">Declined</option>
                  </select>
                </div>
                <div className="min-w-[240px] flex-1">
                  <label className="a-label">Private notes</label>
                  <input name="adminNotes" defaultValue={b.adminNotes ?? ""} className="a-input" placeholder="Deposit paid, contract sent…" />
                </div>
                <button className="a-btn">Save</button>
                <a href={`mailto:${b.email}?subject=${encodeURIComponent("Your photography session")}`} className="a-btn a-btn-outline">
                  Reply by email
                </a>
              </form>
              <form action={deleteBooking.bind(null, b.id)} className="mt-2 text-right">
                <button className="text-xs text-stone-400 hover:text-red-600">Delete request</button>
              </form>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function Item({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs text-stone-400">{label}</dt>
      <dd>{value || "—"}</dd>
    </div>
  );
}
