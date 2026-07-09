import type { Dictionary } from "@/lib/i18n/dictionaries";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { BLOG_URL } from "@/lib/site";

export function SiteHeader({ dict }: { dict: Dictionary }) {
  return (
    <header className="border-b border-neutral-200 dark:border-neutral-800">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <LocalizedLink href="/" className="text-sm font-semibold tracking-tight">
          i18n<span className="text-accent">/</span>app-router
        </LocalizedLink>
        <nav className="flex items-center gap-5 text-sm text-neutral-600 dark:text-neutral-400">
          <LocalizedLink
            href="/about"
            className="hover:text-neutral-900 dark:hover:text-neutral-100"
          >
            {dict.nav.about}
          </LocalizedLink>
          <a
            href={BLOG_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-neutral-900 dark:hover:text-neutral-100"
          >
            {dict.nav.blog}
          </a>
          <LocalizedLink
            href="/contact"
            className="hover:text-neutral-900 dark:hover:text-neutral-100"
          >
            {dict.nav.contact}
          </LocalizedLink>
          <LocaleSwitcher />
        </nav>
      </div>
    </header>
  );
}
