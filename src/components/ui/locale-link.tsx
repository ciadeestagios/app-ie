"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";

import { defaultLocale, resolveLocale, type Locale } from "@/i18n/locales";

type LocaleLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
};

/**
 * Link interno que mantém o `lang` da URL atual. Sem `lang`, ou com `pt`
 * (o padrão), o `href` segue como veio.
 */
function LocaleLink({ href, ...props }: LocaleLinkProps) {
  const lang = resolveLocale(useSearchParams().get("lang"));

  return <Link href={withLang(href, lang)} {...props} />;
}

function withLang(href: string, lang: Locale) {
  if (lang === defaultLocale) return href;

  const [path, hash] = href.split("#");
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}lang=${lang}${hash ? `#${hash}` : ""}`;
}

export { LocaleLink };
