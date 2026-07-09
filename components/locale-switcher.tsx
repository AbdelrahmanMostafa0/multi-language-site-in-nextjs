"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n/config";

export function LocaleSwitcher() {
  const pathname = usePathname(); // e.g. /en/about

  function switchTo(locale: Locale) {
    const rest = pathname.split("/").slice(2).join("/");
    return `/${locale}${rest ? `/${rest}` : ""}`;
  }

  return (
    <nav
      aria-label="Language"
      className="flex items-center gap-0.5 rounded-full border border-neutral-200 p-0.5 dark:border-neutral-800"
    >
      {locales.map((locale) => {
        const active = pathname.startsWith(`/${locale}`);
        return (
          <Link
            key={locale}
            href={switchTo(locale)}
            onClick={() => {
              document.cookie = `locale=${locale}; path=/; max-age=31536000`;
            }}
            aria-current={active ? "true" : undefined}
            className={`rounded-full px-2 py-1 text-xs font-medium uppercase transition-colors ${
              active
                ? "bg-accent text-white"
                : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
            }`}
          >
            {locale}
          </Link>
        );
      })}
    </nav>
  );
}
