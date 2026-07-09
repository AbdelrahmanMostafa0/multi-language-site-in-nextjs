import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { BLOG_URL } from "@/lib/site";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dict = await getDictionary(lang);

  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      <h1 className="text-2xl font-semibold tracking-tight">
        {dict.about.title}
      </h1>
      <p className="mt-4 text-neutral-600 dark:text-neutral-400">
        {dict.about.body}
      </p>
      <a
        href={BLOG_URL}
        target="_blank"
        rel="noreferrer"
        className="mt-6 inline-block font-medium text-accent hover:underline"
      >
        {dict.about.articleCta} →
      </a>
    </div>
  );
}
