/* eslint-disable @next/next/no-img-element */
import type { GalleryTheme } from "@/lib/themes";
import { defaultLogo, isDarkPreset } from "@/lib/brand";

type Props = {
  theme: GalleryTheme;
  title: string;
  subtitle?: string | null;
  coverUrl?: string | null;
  brand: string;
  logoUrl?: string | null;
  /** Compact = used in the admin live preview */
  compact?: boolean;
  ctaHref?: string;
};

export function GalleryCover({ theme, title, subtitle, coverUrl, brand, logoUrl, compact, ctaHref = "#photos" }: Props) {
  const pos = theme.coverFocus === "top" ? "center 20%" : theme.coverFocus === "bottom" ? "center 80%" : "center";
  const layout = coverUrl ? theme.cover : "minimal";
  const h = compact ? "h-56" : "h-[100svh]";

  // Custom uploaded logo wins; otherwise use the built-in NBKBC logo in the right color for the background.
  const onDark = layout === "full" || isDarkPreset(theme.preset);
  const logo = logoUrl || defaultLogo(onDark);
  const Brand = (
    <div className="flex items-center justify-center">
      <img src={logo} alt={brand} className={compact ? "h-6 w-auto" : "h-10 w-auto md:h-14"} />
    </div>
  );

  const titles = (light?: boolean) => (
    <div className={`text-center ${light ? "text-white" : ""}`}>
      <h1
        className={`g-heading font-light leading-tight ${compact ? "text-2xl" : "text-4xl md:text-6xl"}`}
        style={{ letterSpacing: "0.02em" }}
      >
        {title}
      </h1>
      {subtitle ? (
        <p className={`mt-3 uppercase tracking-[0.3em] ${compact ? "text-[0.55rem]" : "text-xs"} ${light ? "text-white/80" : "g-muted"}`}>
          {subtitle}
        </p>
      ) : null}
      {!compact ? (
        <a
          href={ctaHref}
          className={`mt-8 inline-block border px-6 py-3 text-[0.65rem] tracking-[0.3em] uppercase transition ${
            light ? "border-white/80 text-white hover:bg-white hover:text-black" : "border-current hover:opacity-70"
          }`}
        >
          View Gallery
        </a>
      ) : null}
    </div>
  );

  if (layout === "full") {
    return (
      <section className={`relative ${h} w-full overflow-hidden`}>
        <img src={coverUrl!} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos }} />
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative flex h-full flex-col items-center justify-end pb-[14%] text-white">
          {titles(true)}
        </div>
        <div className={`absolute inset-x-0 top-0 ${compact ? "p-3" : "p-6"} text-white`}>{Brand}</div>
      </section>
    );
  }

  if (layout === "split") {
    return (
      <section className={`grid ${compact ? "h-56" : "min-h-[100svh]"} grid-cols-1 md:grid-cols-2`}>
        <div className="relative min-h-[50svh] md:min-h-0">
          <img src={coverUrl!} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos }} />
        </div>
        <div className={`flex flex-col items-center justify-center gap-10 ${compact ? "p-4" : "p-10"}`}>
          {Brand}
          {titles()}
        </div>
      </section>
    );
  }

  if (layout === "framed") {
    return (
      <section className={`${compact ? "px-4 pt-3 pb-4" : "px-6 pt-8 pb-16 md:px-16"}`}>
        <div className={compact ? "mb-3" : "mb-8"}>{Brand}</div>
        <div className={`relative w-full overflow-hidden ${compact ? "h-28" : "h-[62svh]"}`}>
          <img src={coverUrl!} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos }} />
        </div>
        <div className={compact ? "mt-3" : "mt-12"}>
          {titles()}
        </div>
      </section>
    );
  }

  return (
    <section className={`flex flex-col items-center justify-center gap-10 ${compact ? "py-8" : "min-h-[60svh] py-20"}`}>
      {Brand}
      {titles()}
    </section>
  );
}
