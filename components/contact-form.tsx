// components/contact-form.tsx
"use client";

import type { Dictionary } from "@/lib/i18n/dictionaries";

export function ContactForm({ dict }: { dict: Dictionary["contact"] }) {
  return (
    <form className="mt-6 flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300">
        {dict.labels.emailLabel}
        <input
          type="email"
          name="email"
          required
          className="rounded-md border border-neutral-300 bg-transparent px-3 py-2 text-sm text-neutral-900 outline-none transition-colors focus:border-accent dark:border-neutral-700 dark:text-neutral-100"
        />
      </label>
      <button
        type="submit"
        className="mt-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
      >
        {dict.submit}
      </button>
    </form>
  );
}
