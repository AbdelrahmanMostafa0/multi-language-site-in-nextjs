# Multi-Language Site in Next.js

Companion repo for [Multi-Language Sites in Next.js](https://abdelrahmanmostafa.com/blog/multi-language-site-in-nextjs) — locale routing, typed dictionaries, and RTL support in the App Router, built without an i18n library. The article covers the reasoning and tradeoffs; this README walks the actual code that resulted, end to end.

## What's here

- `/en/about`, `/ar/about`, `/fr/about` — every route under a `[lang]` segment, pre-rendered per locale
- Automatic locale detection on first visit — cookie first, `Accept-Language` second
- JSON dictionaries where a missing translation key is a **build error**, not a blank string in prod
- A `LocalizedLink` / `useLocalizedRouter` pair so nothing has to hand-write `/${lang}` prefixes
- `dir="rtl"` for Arabic, plus `hreflang` alternates for search engines

One line summarizes the architecture: the URL owns the locale, a proxy fills the URL in when it's missing, and everything downstream just reads the URL.

## Locale config — one file, everything derives from it

```ts
// lib/i18n/config.ts
export const locales = ["en", "ar", "fr"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ar";
export const rtlLocales: readonly Locale[] = ["ar"];
```

`Locale` is derived from `locales` via `as const`, not maintained as a separate type next to it. Add a fourth language to the array and every `Record<Locale, …>` in the codebase — the dictionary loader, for instance — refuses to compile until that language is wired up.

## Routing — the `[lang]` segment

```
app/[lang]/
  layout.tsx
  page.tsx
  about/page.tsx
  contact/page.tsx
```

`app/[lang]/layout.tsx` validates the segment, sets `<html lang>` / `dir`, and exports `generateStaticParams` so all three locales pre-render at build time rather than being computed per-request:

```ts
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}
```

```ts
const { lang } = await params;
if (!locales.includes(lang as Locale)) notFound();
```

`[lang]` matches any string, so the `notFound()` guard matters — without it, a stray `/xx/about` would try to load a dictionary that doesn't exist instead of cleanly 404ing.

## Detection — `proxy.ts`

A request for `/about` with no locale prefix needs a decision made before anything renders — that's a job for the request layer. In Next.js 16 that file is `proxy.ts` at the project root (the renamed successor to `middleware.ts`), exporting a function called `proxy`:

```ts
// proxy.ts
function detectLocale(request: NextRequest): Locale {
  // 1. explicit user choice, stored when they used the language switcher
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  if (cookie && locales.includes(cookie as Locale)) return cookie as Locale;

  // 2. browser preference, properly weighted
  const languages = new Negotiator({
    headers: { "accept-language": request.headers.get("accept-language") ?? "" },
  }).languages();

  return match(languages, locales, defaultLocale) as Locale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return;

  const url = request.nextUrl.clone();
  url.pathname = `/${detectLocale(request)}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
```

Two design choices worth calling out. The cookie is checked **before** `Accept-Language` — an explicit switcher click is a stronger signal than a browser default, and re-deciding from the header on every visit would silently undo a user's choice. And `Accept-Language` isn't a single value, it's a weighted list (`fr-FR,fr;q=0.9,en;q=0.8`), which is why it's parsed with `negotiator` and resolved against the supported list with `@formatjs/intl-localematcher` rather than by hand. The `matcher` excludes anything with a file extension — otherwise `/favicon.ico` gets redirected to `/en/favicon.ico`, which doesn't exist.

## Dictionaries — typed off English, loaded server-only

```ts
// lib/i18n/dictionaries.ts
import "server-only";
import type { Locale } from "./config";
import type en from "@/dictionaries/en.json";

export type Dictionary = typeof en;

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("@/dictionaries/en.json").then((m) => m.default),
  ar: () => import("@/dictionaries/ar.json").then((m) => m.default),
  fr: () => import("@/dictionaries/fr.json").then((m) => m.default),
};

export function getDictionary(locale: Locale) {
  return dictionaries[locale]();
}
```

`typeof en` makes the English JSON the schema every other locale is checked against — remove a key from `ar.json` and the build fails instead of an Arabic visitor seeing a blank spot where a label should be. `import "server-only"` is the second guardrail: it turns an accidental import from a Client Component into a build error, so translations for locales a visitor isn't using never end up in their bundle.

Server Components call it directly:

```tsx
// app/[lang]/page.tsx
const { lang } = await params;
const dict = await getDictionary(lang);
```

Client Components can't call `getDictionary` — `server-only` forbids it — so they receive the slice they need as a prop instead:

```tsx
// components/contact-form.tsx
"use client";
export function ContactForm({ dict }: { dict: Dictionary["contact"] }) {
  return <label>{dict.labels.emailLabel}</label>;
}
```

`Dictionary["contact"]` types the prop directly off the JSON shape, so the component states exactly which slice it needs and gets exactly that, typo-checked.

## Links that don't need to know the locale

Writing `` href={`/${lang}/about`} `` at every call site works until someone "cleans up" a link back down to `<Link href="/about">` — which silently drops the locale and sends the visitor through the proxy into whichever locale their cookie or browser header resolves to, not the one they were reading. `LocalizedLink` reads the locale from `useParams()` instead, so call sites just pass the bare path:

```tsx
// components/i18n/localized-link.tsx
export function LocalizedLink({ href, ...rest }: Props) {
  const { lang } = useParams<{ lang: Locale }>();
  const to = href.startsWith("/") ? `/${lang}${href}` : href;
  return <Link href={to} {...rest} />;
}
```

```tsx
// components/site-header.tsx
<LocalizedLink href="/about">{dict.nav.about}</LocalizedLink>
```

`components/i18n/use-localized-router.ts` does the same for imperative navigation (`router.push`), for the cases that aren't a plain `<Link>`. The `href.startsWith("/")` check is what keeps both from mangling external URLs or `#anchor` links — only root-relative internal paths get prefixed.

## The switcher

```tsx
// components/locale-switcher.tsx
function switchTo(locale: Locale) {
  const rest = pathname.split("/").slice(2).join("/");
  return `/${locale}${rest ? `/${rest}` : ""}`;
}
```

Swapping locale on `/en/about` lands on `/ar/about`, not the homepage — it re-slices the current path rather than discarding it. The click also writes the same cookie `proxy.ts` reads, which is what makes the choice persist across visits instead of being re-negotiated from the browser header every time.

## RTL and hreflang

Arabic reading direction is set once, on the document root:

```tsx
// app/[lang]/layout.tsx
<html lang={locale} dir={rtlLocales.includes(locale) ? "rtl" : "ltr"}>
```

That flips text direction, list markers, and flex ordering for free. The one thing that can undo it is hardcoded physical CSS (`margin-left`, `text-align: left`) — logical equivalents (`margin-inline-start`, `text-align: start`, or Tailwind's `ms-*`/`text-start` utilities) mirror automatically instead of fighting the `dir` attribute.

`generateMetadata` in the same layout declares `hreflang` alternates, so search engines treat the three locales as translations of one page rather than duplicate content:

```ts
export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    alternates: {
      canonical: `/${lang}`,
      languages: { en: "/en", ar: "/ar", fr: "/fr", "x-default": "/en" },
    },
  };
}
```

## Gotchas

- `proxy.ts`, not `middleware.ts` — renamed in Next.js 16, same job.
- Cookie beats `Accept-Language` — don't let browser defaults override an explicit choice.
- Exclude files with extensions from the proxy `matcher`, or static assets get redirected too.
- `notFound()` on an unrecognized `[lang]` value before trying to load a dictionary for it.
- `server-only` on the dictionary module — one careless client import ships every locale to every visitor.
- English JSON is the schema — a missing key anywhere else is a build error, not a runtime surprise.
- Prefix the locale in one place (`LocalizedLink` / `useLocalizedRouter`), not at every call site.

## Running it

```bash
npm install
npm run dev
```

Hitting `/` with no prefix triggers `proxy.ts`, which redirects to a detected locale. The switcher in the header moves between `/en`, `/ar`, and `/fr` — watch the layout flip direction on Arabic.

## Full write-up

This README covers what the code does; the article covers the reasoning behind each decision — why routing over a client-side locale context, why the cookie/header priority is ordered that way, what the alternatives look like: **[Multi-Language Sites in Next.js](https://abdelrahmanmostafa.com/blog/multi-language-site-in-nextjs)**.
