import { cookies } from "next/headers";
import type { Locale } from "./dictionaries";
export const LOCALE_COOKIE = "dm_locale";
export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return value === "en" ? "en" : "ar";
}
