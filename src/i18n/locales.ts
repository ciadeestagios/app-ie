export const locales = ["pt", "en", "es"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "pt";

export const LOCALE_HEADER = "x-locale";

/**
 * Resolve o idioma a partir do parâmetro `lang` da URL. Ignora maiúsculas e
 * cai em `defaultLocale` quando o valor falta ou não é um idioma suportado.
 */
export function resolveLocale(lang: string | null | undefined): Locale {
  const normalized = lang?.trim().toLowerCase();
  return locales.find((locale) => locale === normalized) ?? defaultLocale;
}
