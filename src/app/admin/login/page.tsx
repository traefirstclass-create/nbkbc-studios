"use client";

import { useActionState } from "react";
import { login } from "../actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <main className="flex min-h-svh items-center justify-center bg-stone-50 px-4">
      <form action={action} className="a-card w-full max-w-sm space-y-5 p-8 shadow-sm">
        <div>
          <p className="font-serif text-2xl">Studio Admin</p>
          <p className="mt-1 text-sm text-stone-500">Sign in to manage galleries and bookings.</p>
        </div>
        <div>
          <label className="a-label" htmlFor="password">
            Password
          </label>
          <input id="password" name="password" type="password" className="a-input" autoFocus required />
        </div>
        {state?.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
        <button className="a-btn w-full" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
