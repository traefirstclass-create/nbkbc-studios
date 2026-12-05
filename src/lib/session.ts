import { SignJWT, jwtVerify } from "jose";

/**
 * Edge/Node-safe JWT helpers (used by proxy.ts and server code).
 * Kept free of `server-only` / `next/headers` so the proxy can import it.
 */

export const ADMIN_COOKIE = "nb_admin";
export const galleryAccessCookie = (galleryId: string) => `nb_ga_${galleryId.slice(0, 8)}`;
export const visitorCookie = (galleryId: string) => `nb_gv_${galleryId.slice(0, 8)}`;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error("SESSION_SECRET must be set to a random string of at least 32 characters.");
  }
  return new TextEncoder().encode(s);
}

export async function signToken(payload: Record<string, unknown>, expiresIn: string) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret());
}

export async function verifyToken<T extends Record<string, unknown>>(token: string | undefined): Promise<T | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as T;
  } catch {
    return null;
  }
}
