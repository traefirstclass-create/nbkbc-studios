"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ClientAccessPage() {
  const [code, setCode] = useState("");
  const router = useRouter();
  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-6 pt-16 pb-32 text-center">
      <p className="eyebrow text-stone-500">Clients</p>
      <h1 className="mt-3 font-serif text-5xl">Your gallery</h1>
      <p className="mt-4 text-stone-600">Open the link from your email, or enter your gallery name below.</p>
      <form
        className="mt-10 w-full space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          const raw = code.trim();
          if (!raw) return;
          const slug = raw.includes("/g/") ? raw.split("/g/")[1].split(/[/?#]/)[0] : raw.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          router.push(`/g/${slug}`);
        }}
      >
        <input className="field text-center" placeholder="e.g. smith-wedding" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn btn-solid w-full">Open gallery</button>
      </form>
    </main>
  );
}
