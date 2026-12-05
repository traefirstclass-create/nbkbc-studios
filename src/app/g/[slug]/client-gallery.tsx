"use client";
import { useMemo, useState, useTransition } from "react";
import type { GalleryTheme } from "@/lib/themes";
import { themeStyle } from "@/lib/themes";
import { GalleryCover } from "@/components/gallery/cover";
import { PhotoGrid } from "@/components/gallery/photo-grid";
import { Lightbox } from "@/components/gallery/lightbox";
import { DownloadIcon, HeartIcon, NoteIcon } from "@/components/icons";
import { identifyVisitor, saveFavoriteNote, signOutVisitor, submitSelections, toggleFavorite } from "../actions";

type Photo = { id: string; thumb: string; web: string; original: string; filename: string; width: number; height: number };
type Collection = { id: string; name: string; kind: string; photos: Photo[] };
type Visitor = { id: string; email: string; name: string | null; submittedAt: string | null };

type Props = {
  gallery: {
    id: string;
    title: string;
    subtitle: string;
    welcomeMessage: string | null;
    allowDownloads: boolean;
    allowFavorites: boolean;
    selectionLimit: number | null;
    coverUrl: string | null;
  };
  theme: GalleryTheme;
  brand: { name: string; logoUrl: string | null; email: string | null };
  collections: Collection[];
  visitor: Visitor | null;
  initialFavorites: { photoId: string; note: string | null }[];
  isPreview: boolean;
};

const FAVORITES_TAB = "__favorites";

function downloadUrl(url: string) {
  return `${url}${url.includes("?") ? "&" : "?"}download=1`;
}

export function ClientGallery({ gallery, theme, brand, collections, visitor: initialVisitor, initialFavorites, isPreview }: Props) {
  const [visitor, setVisitor] = useState<Visitor | null>(initialVisitor);
  const [favs, setFavs] = useState<Map<string, string | null>>(
    () => new Map(initialFavorites.map((f) => [f.photoId, f.note])),
  );
  const [tab, setTab] = useState<string>(collections[0]?.id ?? FAVORITES_TAB);
  const [open, setOpen] = useState<number | null>(null);
  const [emailPrompt, setEmailPrompt] = useState<null | { thenToggle?: string }>(null);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [, start] = useTransition();

  const allPhotos = useMemo(() => collections.flatMap((c) => c.photos), [collections]);
  const shown = useMemo(() => {
    if (tab === FAVORITES_TAB) return allPhotos.filter((p) => favs.has(p.id));
    return collections.find((c) => c.id === tab)?.photos ?? [];
  }, [tab, allPhotos, collections, favs]);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const doToggle = (photoId: string) => {
    if (!gallery.allowFavorites) return;
    if (!visitor) {
      setEmailPrompt({ thenToggle: photoId });
      return;
    }
    // optimistic
    const had = favs.has(photoId);
    const prev = new Map(favs);
    const next = new Map(favs);
    if (had) next.delete(photoId);
    else next.set(photoId, null);
    setFavs(next);
    start(async () => {
      const res = await toggleFavorite(gallery.id, photoId);
      if (!res.ok) {
        setFavs(prev);
        if (res.error === "needs-email") {
          setVisitor(null);
          setEmailPrompt({ thenToggle: photoId });
        } else flash(res.error);
      }
    });
  };

  const limitText = gallery.selectionLimit ? `${favs.size} / ${gallery.selectionLimit}` : `${favs.size}`;
  const lightboxPhotos = shown.map((p) => ({ id: p.id, src: p.web, width: p.width, height: p.height, filename: p.filename }));

  return (
    <div style={themeStyle(theme)} className="min-h-svh">
      {isPreview ? (
        <div className="sticky top-0 z-40 bg-amber-400 px-4 py-1.5 text-center text-xs font-medium text-black">
          Draft preview — only you can see this. Publish the gallery to share it with your client.
        </div>
      ) : null}

      <GalleryCover
        theme={theme}
        title={gallery.title}
        subtitle={gallery.subtitle}
        coverUrl={gallery.coverUrl}
        brand={brand.name}
        logoUrl={brand.logoUrl}
      />

      {/* Sticky toolbar */}
      <div
        id="photos"
        className="sticky top-0 z-30 border-b backdrop-blur"
        style={{ borderColor: "var(--g-border)", backgroundColor: "color-mix(in srgb, var(--g-bg) 88%, transparent)" }}
      >
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
          <div className="flex min-w-0 items-center gap-5 overflow-x-auto">
            <span className="g-heading hidden whitespace-nowrap text-lg md:block">{gallery.title}</span>
            <nav className="flex items-center gap-4 text-[0.7rem] tracking-[0.2em] uppercase">
              {collections.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setTab(c.id)}
                  className={`whitespace-nowrap border-b pb-0.5 transition ${tab === c.id ? "border-current" : "g-muted border-transparent hover:opacity-80"}`}
                >
                  {c.name} <span className="g-muted">({c.photos.length})</span>
                </button>
              ))}
              {gallery.allowFavorites ? (
                <button
                  onClick={() => setTab(FAVORITES_TAB)}
                  className={`flex items-center gap-1.5 whitespace-nowrap border-b pb-0.5 transition ${tab === FAVORITES_TAB ? "border-current" : "g-muted border-transparent hover:opacity-80"}`}
                >
                  <HeartIcon size={13} filled={tab === FAVORITES_TAB} /> Favorites ({limitText})
                </button>
              ) : null}
            </nav>
          </div>
          {gallery.allowFavorites ? (
            <div className="flex items-center gap-3">
              {visitor ? (
                <button
                  className="g-muted hidden text-xs hover:underline sm:block"
                  title="Switch account"
                  onClick={() =>
                    start(async () => {
                      await signOutVisitor(gallery.id);
                      setVisitor(null);
                      setFavs(new Map());
                    })
                  }
                >
                  {visitor.email}
                </button>
              ) : null}
              <button className="g-btn g-btn-accent" onClick={() => (visitor ? setSubmitOpen(true) : setEmailPrompt({}))}>
                {visitor?.submittedAt ? "Update selections" : "Submit selections"}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <main className="mx-auto max-w-[1600px] px-3 py-8 md:px-8 md:py-12">
        {gallery.welcomeMessage && tab === collections[0]?.id ? (
          <p className="g-muted mx-auto mb-10 max-w-2xl whitespace-pre-line text-center leading-relaxed">{gallery.welcomeMessage}</p>
        ) : null}

        {gallery.allowFavorites && tab === collections[0]?.id && collections[0]?.kind === "proofs" ? (
          <p className="g-muted mx-auto mb-8 max-w-xl text-center text-xs tracking-[0.15em] uppercase">
            Tap the <HeartIcon size={12} filled /> on the photos you love
            {gallery.selectionLimit ? ` — choose up to ${gallery.selectionLimit}` : ""}, then press Submit selections.
          </p>
        ) : null}

        {visitor?.submittedAt ? (
          <p className="mx-auto mb-8 max-w-xl text-center text-sm" style={{ color: "var(--g-accent)" }}>
            ✓ Selections sent on {new Date(visitor.submittedAt).toLocaleDateString()}. You can still make changes and update them.
          </p>
        ) : null}

        {shown.length === 0 ? (
          <p className="g-muted py-24 text-center text-sm">
            {tab === FAVORITES_TAB ? "No favorites yet — tap the heart on any photo to add it here." : "No photos here yet."}
          </p>
        ) : (
          <PhotoGrid
            photos={shown}
            theme={theme}
            onOpen={setOpen}
            renderOverlay={(p) => (
              <>
                {gallery.allowFavorites ? (
                  <button
                    onClick={() => doToggle(p.id)}
                    aria-label={favs.has(p.id) ? "Remove from favorites" : "Add to favorites"}
                    className={`absolute right-2 bottom-2 rounded-full p-2 text-white drop-shadow transition ${
                      favs.has(p.id) ? "opacity-100" : "opacity-100 md:opacity-0 md:group-hover:opacity-100"
                    }`}
                    style={favs.has(p.id) ? { color: "var(--g-accent)", backgroundColor: "rgba(255,255,255,0.92)" } : { backgroundColor: "rgba(0,0,0,0.25)" }}
                  >
                    <HeartIcon size={18} filled={favs.has(p.id)} />
                  </button>
                ) : null}
                {gallery.allowDownloads ? (
                  <a
                    href={downloadUrl(p.original)}
                    aria-label="Download"
                    className="absolute bottom-2 left-2 rounded-full bg-black/25 p-2 text-white opacity-0 drop-shadow transition group-hover:opacity-100"
                  >
                    <DownloadIcon size={18} />
                  </a>
                ) : null}
                {favs.get(p.id) ? (
                  <span className="absolute top-2 right-2 rounded-full bg-white/90 p-1.5 text-black" title="Has a note">
                    <NoteIcon size={13} />
                  </span>
                ) : null}
              </>
            )}
          />
        )}
      </main>

      <footer className="g-muted border-t px-6 py-10 text-center text-xs tracking-[0.2em] uppercase" style={{ borderColor: "var(--g-border)" }}>
        {brand.name}
        {brand.email ? (
          <>
            {" "}
            · <a href={`mailto:${brand.email}`} className="hover:underline">{brand.email}</a>
          </>
        ) : null}
      </footer>

      {open !== null && lightboxPhotos[open] ? (
        <Lightbox
          photos={lightboxPhotos}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
          toolbar={(p) => (
            <>
              {gallery.allowFavorites ? (
                <button
                  onClick={() => doToggle(p.id)}
                  className="flex items-center gap-2 rounded-full px-3 py-2 text-xs tracking-wider uppercase hover:bg-white/10"
                  style={favs.has(p.id) ? { color: "var(--g-accent)" } : undefined}
                >
                  <HeartIcon filled={favs.has(p.id)} /> <span className="hidden sm:inline">{favs.has(p.id) ? "Favorited" : "Favorite"}</span>
                </button>
              ) : null}
              {gallery.allowFavorites && favs.has(p.id) ? (
                <button onClick={() => setNoteFor(p.id)} className="flex items-center gap-2 rounded-full px-3 py-2 text-xs tracking-wider uppercase hover:bg-white/10">
                  <NoteIcon /> <span className="hidden sm:inline">{favs.get(p.id) ? "Edit note" : "Add note"}</span>
                </button>
              ) : null}
              {gallery.allowDownloads ? (
                <a
                  href={downloadUrl(shown.find((s) => s.id === p.id)?.original ?? p.src)}
                  className="flex items-center gap-2 rounded-full px-3 py-2 text-xs tracking-wider uppercase hover:bg-white/10"
                >
                  <DownloadIcon /> <span className="hidden sm:inline">Download</span>
                </a>
              ) : null}
            </>
          )}
          footer={(p) =>
            favs.get(p.id) ? <p className="mx-auto max-w-xl text-center text-sm text-white/70">Note: {favs.get(p.id)}</p> : null
          }
        />
      ) : null}

      {emailPrompt ? (
        <EmailModal
          galleryId={gallery.id}
          onClose={() => setEmailPrompt(null)}
          onDone={(res) => {
            setVisitor(res.visitor);
            const merged = new Map(res.favorites.map((f) => [f.photoId, f.note] as const));
            setFavs(merged);
            const pending = emailPrompt.thenToggle;
            setEmailPrompt(null);
            if (pending && !merged.has(pending)) {
              start(async () => {
                const r = await toggleFavorite(gallery.id, pending);
                if (r.ok) setFavs((m) => new Map(m).set(pending, null));
                else flash(r.error);
              });
            }
          }}
        />
      ) : null}

      {noteFor ? (
        <NoteModal
          initial={favs.get(noteFor) ?? ""}
          onClose={() => setNoteFor(null)}
          onSave={(note) => {
            const id = noteFor;
            setFavs((m) => new Map(m).set(id, note || null));
            setNoteFor(null);
            start(async () => {
              const r = await saveFavoriteNote(gallery.id, id, note);
              if (!r.ok) flash("Couldn't save your note — please try again.");
            });
          }}
        />
      ) : null}

      {submitOpen && visitor ? (
        <SubmitModal
          count={favs.size}
          limit={gallery.selectionLimit}
          onClose={() => setSubmitOpen(false)}
          onSubmit={async (note) => {
            const r = await submitSelections(gallery.id, note);
            if (r.ok) {
              setVisitor({ ...visitor, submittedAt: r.submittedAt });
              setSubmitOpen(false);
              flash("Thank you! Your selections were sent.");
            } else flash(r.error === "needs-email" ? "Please enter your email again." : r.error);
          }}
        />
      ) : null}

      {toast ? (
        <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-black/85 px-5 py-3 text-sm text-white shadow-lg fade-in">
          {toast}
        </div>
      ) : null}
    </div>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/50 p-4 fade-in" onClick={onClose}>
      <div
        className="w-full max-w-md p-8 shadow-2xl"
        style={{ backgroundColor: "var(--g-bg)", color: "var(--g-fg)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

function EmailModal({
  galleryId,
  onClose,
  onDone,
}: {
  galleryId: string;
  onClose: () => void;
  onDone: (res: { visitor: Visitor; favorites: { photoId: string; note: string | null }[] }) => void;
}) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <Modal onClose={onClose}>
      <h2 className="g-heading text-2xl">Save your favorites</h2>
      <p className="g-muted mt-2 text-sm">
        Enter your email so your selections are saved and sent to your photographer. Use the same email to pick up where you left off on any device.
      </p>
      <form
        className="mt-6 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          start(async () => {
            const res = await identifyVisitor(galleryId, { email, name });
            if (res.ok) onDone(res);
            else setError(res.error);
          });
        }}
      >
        <input className="g-input" placeholder="Your name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="g-input" type="email" required placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="g-muted text-xs tracking-widest uppercase" onClick={onClose}>
            Cancel
          </button>
          <button className="g-btn g-btn-accent" disabled={pending}>
            {pending ? "Saving…" : "Continue"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function NoteModal({ initial, onClose, onSave }: { initial: string; onClose: () => void; onSave: (note: string) => void }) {
  const [note, setNote] = useState(initial);
  return (
    <Modal onClose={onClose}>
      <h2 className="g-heading text-2xl">Note for your photographer</h2>
      <p className="g-muted mt-2 text-sm">Any editing requests for this photo? (e.g. “black &amp; white please”, “crop tighter”)</p>
      <textarea
        className="mt-5 h-28 w-full resize-none border p-3 text-sm outline-none"
        style={{ borderColor: "var(--g-border)", backgroundColor: "transparent" }}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        autoFocus
      />
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" className="g-muted text-xs tracking-widest uppercase" onClick={onClose}>
          Cancel
        </button>
        <button className="g-btn g-btn-accent" onClick={() => onSave(note)}>
          Save note
        </button>
      </div>
    </Modal>
  );
}

function SubmitModal({
  count,
  limit,
  onClose,
  onSubmit,
}: {
  count: number;
  limit: number | null;
  onClose: () => void;
  onSubmit: (note: string) => Promise<void>;
}) {
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  return (
    <Modal onClose={onClose}>
      <h2 className="g-heading text-2xl">Send your selections</h2>
      <p className="g-muted mt-2 text-sm">
        You’ve chosen <strong style={{ color: "var(--g-fg)" }}>{count}</strong> photo{count === 1 ? "" : "s"}
        {limit ? ` of ${limit}` : ""}. Your photographer will be notified which images to edit.
      </p>
      <textarea
        className="mt-5 h-24 w-full resize-none border p-3 text-sm outline-none"
        style={{ borderColor: "var(--g-border)", backgroundColor: "transparent" }}
        placeholder="Anything else you'd like to add? (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" className="g-muted text-xs tracking-widest uppercase" onClick={onClose}>
          Keep browsing
        </button>
        <button className="g-btn g-btn-accent" disabled={pending || count === 0} onClick={() => start(() => onSubmit(note))}>
          {pending ? "Sending…" : "Submit"}
        </button>
      </div>
    </Modal>
  );
}
