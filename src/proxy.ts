import { NextRequest, NextResponse } from "next/server";

import { LOCALE_HEADER, resolveLocale } from "@/i18n/locales";

/**
 * Lê `?lang=` e repassa o idioma no cabeçalho `x-locale` da requisição, que o
 * `src/i18n/request.ts` lê. O caminho nunca é reescrito nem redirecionado.
 */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(
    LOCALE_HEADER,
    resolveLocale(request.nextUrl.searchParams.get("lang"))
  );

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
