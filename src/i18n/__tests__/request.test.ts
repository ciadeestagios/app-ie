/** @jest-environment node */
import { headers } from "next/headers";

import requestConfig from "@/i18n/request";
import { LOCALE_HEADER } from "@/i18n/locales";
import en from "@/i18n/messages/en.json";
import pt from "@/i18n/messages/pt.json";

jest.mock("next/headers", () => ({ headers: jest.fn() }));
// O next-intl devolve a própria função de configuração, sem envolver o resultado.
jest.mock("next-intl/server", () => ({
  getRequestConfig: (config: unknown) => config,
}));

const mockHeaders = (locale: string | null) =>
  (headers as jest.Mock).mockResolvedValue(
    new Headers(locale ? { [LOCALE_HEADER]: locale } : {})
  );

const run = () =>
  (
    requestConfig as unknown as () => Promise<{
      locale: string;
      messages: unknown;
    }>
  )();

describe("request config do next-intl", () => {
  it("carrega as mensagens do idioma de x-locale", async () => {
    mockHeaders("en");

    expect(await run()).toEqual({ locale: "en", messages: en });
  });

  it.each([null, "fr"])("cai em pt quando x-locale é %p", async (value) => {
    mockHeaders(value);

    expect(await run()).toEqual({ locale: "pt", messages: pt });
  });
});
