import type { Dictionary } from "@/lib/i18n/dictionaries";
import { BLOG_URL } from "@/lib/site";

export function SiteFooter({ dict }: { dict: Dictionary }) {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-2 px-6 py-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
        <p>{dict.footer.tagline}</p>
        <a
          href={BLOG_URL}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-accent hover:underline"
        >
          {dict.about.articleCta}
        </a>
      </div>
    </footer>
  );
}
