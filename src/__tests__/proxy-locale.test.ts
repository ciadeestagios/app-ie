/** @jest-environment node */
import { NextRequest } from "next/server";

import { LOCALE_HEADER } from "@/i18n/locales";
import { proxy } from "@/proxy";

// O Next expõe os cabeçalhos repassados à requisição com este prefixo.
const FORWARDED = `x-middleware-request-${LOCALE_HEADER}`;

function run(url: string, headers?: HeadersInit) {
  return proxy(new NextRequest(`http://localhost${url}`, { headers }));
}

describe("proxy (idioma)", () => {
  it.each([
    ["/vagas?lang=es", "es"],
    ["/vagas?lang=en", "en"],
    ["/vagas", "pt"],
    ["/vagas?lang=fr", "pt"],
  ])("%s repassa x-locale: %s", (url, locale) => {
    expect(run(url).headers.get(FORWARDED)).toBe(locale);
  });

  it("não reescreve nem redireciona o caminho", () => {
    const response = run("/vagas?lang=en");

    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("não aceita x-locale vindo do cliente", () => {
    expect(
      run("/vagas", { [LOCALE_HEADER]: "es" }).headers.get(FORWARDED)
    ).toBe("pt");
  });
});
