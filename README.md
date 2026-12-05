# NBKBC Studios — Portfolio, Client Galleries & Booking

A Pixieset-style site for a single photographer, built with Next.js 16 (App Router), Neon Postgres (Drizzle ORM) and Vercel Blob.

## What's inside

**Public site**: home, portfolio (built from galleries you mark "Feature on portfolio"; only edited sets are shown, never proofs), about, a booking page with packages and a request form, and a client login page.

**Client galleries** (`/g/<link>`):
- Optional password, plus draft/published status.
- Sets inside a gallery, for example **Proofs** and **Edited**. You can add more or hide any set.
- Clients tap ♥ to favorite photos. They enter their email once, and their picks are saved across devices.
- Optional selection limit (for example "choose 25"), per-photo notes ("make this B&W"), and a **Submit selections** button.
- Lightbox with keyboard and swipe, plus optional full-resolution downloads.
- **Fully themeable per gallery**: 6 color themes plus a custom accent, 4 font pairings, 4 cover layouts, 3 grid styles, spacing and columns. A live preview in the admin shows each change.

**Admin** (`/admin`): dashboard, galleries (upload, move, delete, set cover, sort), design, settings, client selections (with **Copy for Lightroom** filename lists), booking requests with status, packages, and Site & Brand (logo, hero, about, contact).

## Deploy on Vercel (one-time setup)

1. **Import the repo** at vercel.com/new and pick this GitHub repository.
2. **Add storage** under Project → **Storage**:
   - **Neon** (Postgres). Connect it to the project. This sets `DATABASE_URL`.
   - **Blob**. Create a store with **public** access and connect it. This sets `BLOB_READ_WRITE_TOKEN`.
3. **Add environment variables** under Project → Settings → Environment Variables:
   - `ADMIN_PASSWORD` is the photographer's login password.
   - `SESSION_SECRET` is a random string of 32+ characters. You can make one with `openssl rand -base64 48`.
4. **Redeploy.** Database tables are created automatically during each build (`scripts/migrate.mjs`).
5. Visit `/admin/login`. Start in **Site & Brand** to upload the logo and hero image, then add **Packages**, then create your first gallery.

## Local development

```bash
npm i -g vercel && vercel link && vercel env pull .env.local
npm install
npm run db:migrate
npm run dev
```

If you change `src/db/schema.ts`, run `npm run db:generate` to create a new migration and commit the `drizzle/` folder.

## Roadmap ideas

- Import client photos from **Google Drive** (planned). Drive files can feed the same `addPhoto` action the uploader uses.
- Email notifications (new booking or selections submitted) via a Marketplace email provider.
- "Download all" zip, booking deposits via Stripe, and drag-and-drop photo reordering.
