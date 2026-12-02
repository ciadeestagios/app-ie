/** @jest-environment node */
import fs from "node:fs";
import path from "node:path";

import { diffKeys, flattenMessages, type Messages } from "@/i18n/keys";
import { defaultLocale, locales } from "@/i18n/locales";

const MESSAGES_DIR = path.resolve(__dirname, "../messages");

function load(locale: string) {
  const file = path.join(MESSAGES_DIR, `${locale}.json`);
  expect(fs.existsSync(file)).toBe(true);
  return flattenMessages(JSON.parse(fs.readFileSync(file, "utf8")) as Messages);
}

describe("paridade das mensagens", () => {
  const base = load(defaultLocale);

  it.each(locales.filter((locale) => locale !== defaultLocale))(
    "%s tem as mesmas chaves do idioma padrão e nenhum valor vazio",
    (locale) => {
      expect(diffKeys(base, load(locale))).toEqual({
        missing: [],
        extra: [],
        empty: [],
      });
    }
  );

  it("o idioma padrão não tem valores vazios", () => {
    expect(diffKeys(base, base).empty).toEqual([]);
  });
});
