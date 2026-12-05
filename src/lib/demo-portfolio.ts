/**
 * Demo portfolio shown ONLY while no real gallery is marked "Feature on my public portfolio".
 * As soon as the photographer features a gallery in the admin, these disappear automatically.
 * To remove completely: delete this file, public/demo-portfolio/, and the fallbacks in lib/data.ts.
 */

type DemoPhoto = { file: string; width: number; height: number };
type DemoGallery = { slug: string; title: string; category: string; photos: DemoPhoto[] };

const p = (file: string, width: number, height: number): DemoPhoto => ({ file: `/demo-portfolio/${file}.jpg`, width, height });

export const DEMO_GALLERIES: DemoGallery[] = [
  {
    slug: "studio-portraits",
    title: "Studio Portraits",
    category: "Portraits",
    photos: [p("portrait-1", 784, 1056), p("portrait-3", 786, 1156), p("portrait-2", 786, 1190)],
  },
  {
    slug: "street-style",
    title: "Street Style",
    category: "Lifestyle",
    photos: [p("street-2", 784, 1188), p("street-1", 790, 1190), p("street-3", 784, 1196)],
  },
  {
    slug: "shoreline",
    title: "Shoreline",
    category: "Swim",
    photos: [p("swim-1", 782, 1194), p("swim-2", 792, 1194)],
  },
  {
    slug: "maternity",
    title: "Maternity",
    category: "Maternity",
    photos: [p("maternity-1", 786, 1188)],
  },
  {
    slug: "brand-stories",
    title: "Brand Stories",
    category: "Branding",
    photos: [p("brand-1", 794, 1190)],
  },
];

export function demoPortfolioItems() {
  return DEMO_GALLERIES.map((g) => ({
    id: `demo-${g.slug}`,
    slug: g.slug,
    title: g.title,
    category: g.category,
    eventDate: null,
    cover: { url: g.photos[0].file, width: g.photos[0].width, height: g.photos[0].height },
  }));
}

export function demoPortfolioGallery(slug: string) {
  const g = DEMO_GALLERIES.find((x) => x.slug === slug);
  if (!g) return null;
  return {
    title: g.title,
    category: g.category,
    eventDate: null,
    photos: g.photos.map((ph, i) => ({ id: `${g.slug}-${i}`, url: ph.file, thumb: ph.file, width: ph.width, height: ph.height })),
  };
}

/** All demo photos, used for the homepage hero collage when no hero image is set. */
export const DEMO_HERO = [p("portrait-2", 786, 1190), p("street-2", 784, 1188), p("brand-1", 794, 1190)];
