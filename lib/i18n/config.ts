export const locales = ["en", "ar", "fr"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ar";
export const rtlLocales: readonly Locale[] = ["ar"];
