import Link from "next/link";
import { createGallery } from "../../../actions";

export default function NewGalleryPage() {
  return (
    <div className="mx-auto max-w-xl">
      <Link href="/admin/galleries" className="text-sm text-stone-500 hover:text-stone-900">
        ← Galleries
      </Link>
      <h1 className="mt-2 font-serif text-3xl">New client gallery</h1>
      <p className="mt-1 text-sm text-stone-500">
        We’ll create <strong>Proofs</strong> and <strong>Edited</strong> sets for you. You can customize the look after it’s created.
      </p>
      <form action={createGallery} className="a-card mt-6 space-y-4 p-6">
        <div>
          <label className="a-label">Gallery title *</label>
          <input name="title" className="a-input" placeholder="e.g. Jasmine & Marcus — Engagement" required autoFocus />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="a-label">Client name</label>
            <input name="clientName" className="a-input" />
          </div>
          <div>
            <label className="a-label">Client email</label>
            <input name="clientEmail" type="email" className="a-input" />
          </div>
          <div>
            <label className="a-label">Session date</label>
            <input name="eventDate" type="date" className="a-input" />
          </div>
          <div>
            <label className="a-label">Selection limit</label>
            <input name="selectionLimit" type="number" min={1} className="a-input" placeholder="No limit" />
          </div>
        </div>
        <div>
          <label className="a-label">Gallery password</label>
          <input name="password" className="a-input" placeholder="Leave blank for link-only access" />
        </div>
        <div className="flex justify-end pt-2">
          <button className="a-btn">Create gallery</button>
        </div>
      </form>
    </div>
  );
}
