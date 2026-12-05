import { eq } from "drizzle-orm";
import { db, siteSettings } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/data";
import { SiteSettingsForm } from "./form";

export default async function SettingsPage() {
  await requireAdmin();
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1));
  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl">Site &amp; brand</h1>
      <p className="mt-1 text-sm text-stone-500">Your logo, homepage, about section and contact details.</p>
      <SiteSettingsForm s={row ?? DEFAULT_SETTINGS} />
    </div>
  );
}
