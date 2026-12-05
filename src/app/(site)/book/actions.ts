"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, bookings } from "@/db";
import { optStr, str } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(1, "Please tell us your name").max(200),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().max(50).nullable(),
  packageId: z.string().uuid().nullable(),
  sessionType: z.string().max(100).nullable(),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  preferredTime: z.string().max(50).nullable(),
  location: z.string().max(300).nullable(),
  message: z.string().max(5000).nullable(),
});

export type BookingState = { ok?: boolean; error?: string } | undefined;

export async function requestBooking(_prev: BookingState, form: FormData): Promise<BookingState> {
  // Honeypot: real people never fill this hidden field.
  if (str(form, "company")) return { ok: true };

  const parsed = schema.safeParse({
    name: str(form, "name"),
    email: str(form, "email"),
    phone: optStr(form, "phone"),
    packageId: optStr(form, "packageId"),
    sessionType: optStr(form, "sessionType"),
    preferredDate: optStr(form, "preferredDate"),
    preferredTime: optStr(form, "preferredTime"),
    location: optStr(form, "location"),
    message: optStr(form, "message"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form." };

  if (parsed.data.preferredDate) {
    if (parsed.data.preferredDate < new Date().toISOString().slice(0, 10)) {
      return { error: "Please choose a date in the future." };
    }
    const taken = await db
      .select({ id: bookings.id })
      .from(bookings)
      .where(and(eq(bookings.preferredDate, parsed.data.preferredDate), eq(bookings.status, "confirmed")));
    if (taken.length) return { error: "Sorry — that date is already booked. Please choose another date." };
  }

  await db.insert(bookings).values(parsed.data);
  return { ok: true };
}
