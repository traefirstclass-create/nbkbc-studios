import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow text-stone-500">404</p>
      <h1 className="mt-3 font-serif text-5xl">Page not found</h1>
      <p className="mt-4 max-w-md text-stone-600">
        If you’re looking for your gallery, double-check the link from your email — or the gallery may not be published yet.
      </p>
      <Link href="/" className="btn btn-ghost mt-10">
        Back home
      </Link>
    </main>
  );
}
