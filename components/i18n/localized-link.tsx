"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ComponentProps } from "react";
import type { Locale } from "@/lib/i18n/config";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

export function LocalizedLink({ href, ...rest }: Props) {
  const { lang } = useParams<{ lang: Locale }>();
  // prefix internal, root-relative paths only — leave external URLs and #hashes alone
  const to = href.startsWith("/") ? `/${lang}${href}` : href;
  return <Link href={to} {...rest} />;
}
