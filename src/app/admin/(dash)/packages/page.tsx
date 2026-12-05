import { asc } from "drizzle-orm";
import { db, packages, type Package } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { deletePackage, savePackage } from "../../actions";

export default async function PackagesPage() {
  await requireAdmin();
  const rows = await db.select().from(packages).orderBy(asc(packages.sortOrder), asc(packages.name));
  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl">Packages</h1>
      <p className="mt-1 text-sm text-stone-500">Shown on your public Book page. Clients choose one when they request a session.</p>
      <div className="mt-6 space-y-4">
        {rows.map((p) => (
          <PackageForm key={p.id} pkg={p} />
        ))}
        <div>
          <p className="mb-2 text-sm font-medium">Add a package</p>
          <PackageForm />
        </div>
      </div>
    </div>
  );
}

function PackageForm({ pkg }: { pkg?: Package }) {
  return (
    <div className="a-card p-5">
      <form action={savePackage} className="grid gap-3 sm:grid-cols-6">
        <input type="hidden" name="id" value={pkg?.id ?? ""} />
        <div className="sm:col-span-3">
          <label className="a-label">Name</label>
          <input name="name" defaultValue={pkg?.name} className="a-input" required placeholder="Portrait Session" />
        </div>
        <div className="sm:col-span-1">
          <label className="a-label">Price</label>
          <input name="price" defaultValue={pkg?.price} className="a-input" placeholder="$350" />
        </div>
        <div className="sm:col-span-1">
          <label className="a-label">Duration</label>
          <input name="duration" defaultValue={pkg?.duration ?? ""} className="a-input" placeholder="1 hour" />
        </div>
        <div className="sm:col-span-1">
          <label className="a-label">Order</label>
          <input name="sortOrder" type="number" defaultValue={pkg?.sortOrder ?? 0} className="a-input" />
        </div>
        <div className="sm:col-span-6">
          <label className="a-label">What’s included</label>
          <textarea name="description" defaultValue={pkg?.description} rows={3} className="a-input" placeholder={"One location\n25 edited images\nOnline gallery"} />
          <p className="mt-1 text-xs text-stone-400">One item per line — shown as a list.</p>
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-3">
          <input type="checkbox" name="active" defaultChecked={pkg?.active ?? true} className="accent-stone-900" /> Show on website
        </label>
        <div className="flex justify-end gap-2 sm:col-span-3">
          <button className="a-btn">{pkg ? "Save" : "Add package"}</button>
        </div>
      </form>
      {pkg ? (
        <form action={deletePackage.bind(null, pkg.id)} className="mt-2 text-right">
          <button className="text-xs text-stone-400 hover:text-red-600">Delete</button>
        </form>
      ) : null}
    </div>
  );
}
