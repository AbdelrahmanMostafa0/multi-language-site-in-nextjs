// proxy.ts (project root — this is middleware.ts's new name in Next 16)
import { NextResponse, type NextRequest } from "next/server";
import Negotiator from "negotiator";
import { match } from "@formatjs/intl-localematcher";
import { locales, defaultLocale, type Locale } from "@/lib/i18n/config";

const LOCALE_COOKIE = "locale";

function detectLocale(request: NextRequest): Locale {
  // 1. explicit user choice, stored when they used the language switcher
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  if (cookie && locales.includes(cookie as Locale)) return cookie as Locale;

  // 2. browser preference, properly weighted
  const languages = new Negotiator({
    headers: {
      "accept-language": request.headers.get("accept-language") ?? "",
    },
  }).languages();

  return match(languages, locales, defaultLocale) as Locale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return; // already prefixed — nothing to do

  const url = request.nextUrl.clone();
  url.pathname = `/${detectLocale(request)}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // skip Next internals, API routes, and anything with a file extension
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
