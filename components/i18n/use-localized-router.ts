"use client";

import { useRouter, useParams } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";

export function useLocalizedRouter() {
  const router = useRouter();
  const { lang } = useParams<{ lang: Locale }>();
  const withLang = (href: string) =>
    href.startsWith("/") ? `/${lang}${href}` : href;

  return {
    ...router,
    push: (href: string) => router.push(withLang(href)),
    replace: (href: string) => router.replace(withLang(href)),
  };
}
