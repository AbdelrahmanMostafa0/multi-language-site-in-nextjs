import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { LocalizedLink } from "@/components/i18n/localized-link";

export default async function Home({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-6 py-24">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        {dict.home.title}
      </h1>
      <p className="max-w-xl text-lg text-neutral-600 dark:text-neutral-400">
        {dict.home.subtitle}
      </p>
      <LocalizedLink
        href="/about"
        className="inline-flex items-center gap-1 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
      >
        {dict.home.cta}
      </LocalizedLink>
    </div>
  );
}
