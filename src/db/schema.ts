import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  date,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { GalleryTheme } from "@/lib/themes";

/** Single-row table holding brand + site content the photographer edits in Admin → Site settings. */
export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  businessName: text("business_name").notNull().default("NBKBC Studios"),
  tagline: text("tagline").notNull().default("Photography"),
  logoUrl: text("logo_url"),
  heroImageUrl: text("hero_image_url"),
  heroHeadline: text("hero_headline").notNull().default("Moments, beautifully kept."),
  aboutTitle: text("about_title").notNull().default("About"),
  aboutText: text("about_text").notNull().default(""),
  aboutImageUrl: text("about_image_url"),
  email: text("email"),
  phone: text("phone"),
  location: text("location"),
  instagram: text("instagram"),
  accentColor: text("accent_color").notNull().default("#1a1a1a"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const galleries = pgTable(
  "galleries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    clientName: text("client_name"),
    clientEmail: text("client_email"),
    eventDate: date("event_date"),
    /** draft = only the photographer can see it; published = clients with the link can view */
    status: text("status", { enum: ["draft", "published"] }).notNull().default("draft"),
    password: text("password"),
    coverPhotoId: uuid("cover_photo_id"),
    theme: jsonb("theme").$type<Partial<GalleryTheme>>().notNull().default({}),
    welcomeMessage: text("welcome_message"),
    allowDownloads: boolean("allow_downloads").notNull().default(false),
    allowFavorites: boolean("allow_favorites").notNull().default(true),
    selectionLimit: integer("selection_limit"),
    showOnPortfolio: boolean("show_on_portfolio").notNull().default(false),
    portfolioCategory: text("portfolio_category"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("galleries_slug_idx").on(t.slug)],
);

/** Sets inside a gallery, e.g. "Proofs" and "Edited". */
export const collections = pgTable(
  "collections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    galleryId: uuid("gallery_id")
      .notNull()
      .references(() => galleries.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    kind: text("kind", { enum: ["proofs", "edited", "other"] }).notNull().default("other"),
    sortOrder: integer("sort_order").notNull().default(0),
    hidden: boolean("hidden").notNull().default(false),
  },
  (t) => [index("collections_gallery_idx").on(t.galleryId)],
);

export const photos = pgTable(
  "photos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    galleryId: uuid("gallery_id")
      .notNull()
      .references(() => galleries.id, { onDelete: "cascade" }),
    collectionId: uuid("collection_id")
      .notNull()
      .references(() => collections.id, { onDelete: "cascade" }),
    filename: text("filename").notNull(),
    /** Full-resolution original (used for downloads) */
    originalUrl: text("original_url").notNull(),
    /** ~2400px long edge, used in the lightbox */
    webUrl: text("web_url").notNull(),
    /** ~900px long edge, used in grids */
    thumbUrl: text("thumb_url").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("photos_collection_idx").on(t.collectionId), index("photos_gallery_idx").on(t.galleryId)],
);

/** A person (identified by email) viewing a gallery and making selections. */
export const galleryVisitors = pgTable(
  "gallery_visitors",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    galleryId: uuid("gallery_id")
      .notNull()
      .references(() => galleries.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    name: text("name"),
    submittedAt: timestamp("submitted_at"),
    submitNote: text("submit_note"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("visitors_gallery_email_idx").on(t.galleryId, t.email)],
);

export const favorites = pgTable(
  "favorites",
  {
    visitorId: uuid("visitor_id")
      .notNull()
      .references(() => galleryVisitors.id, { onDelete: "cascade" }),
    photoId: uuid("photo_id")
      .notNull()
      .references(() => photos.id, { onDelete: "cascade" }),
    note: text("note"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.visitorId, t.photoId] })],
);

export const packages = pgTable("packages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  price: text("price").notNull().default(""),
  duration: text("duration"),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const bookings = pgTable("bookings", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  packageId: uuid("package_id").references(() => packages.id, { onDelete: "set null" }),
  sessionType: text("session_type"),
  preferredDate: date("preferred_date"),
  preferredTime: text("preferred_time"),
  location: text("location"),
  message: text("message"),
  status: text("status", { enum: ["new", "confirmed", "completed", "declined"] })
    .notNull()
    .default("new"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Gallery = typeof galleries.$inferSelect;
export type Collection = typeof collections.$inferSelect;
export type Photo = typeof photos.$inferSelect;
export type SiteSettings = typeof siteSettings.$inferSelect;
export type Package = typeof packages.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
