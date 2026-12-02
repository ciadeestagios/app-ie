/** @jest-environment node */
import fs from "node:fs";
import path from "node:path";

import {
  compareMessages,
  findEmptyMessages,
  flattenMessages,
  type Messages,
} from "@/i18n/keys";
import { defaultLocale, locales } from "@/i18n/locales";

const MESSAGES_DIR = path.resolve(__dirname, "../messages");

function loadMessages(locale: string) {
  const file = path.join(MESSAGES_DIR, `${locale}.json`);
  return flattenMessages(JSON.parse(fs.readFileSync(file, "utf8")) as Messages);
}

describe("paridade das mensagens", () => {
  const reference = loadMessages(defaultLocale);

  it.each(locales.filter((locale) => locale !== defaultLocale))(
    "%s tem as mesmas chaves do idioma padrão e nenhum valor vazio",
    (locale) => {
      expect(compareMessages(reference, loadMessages(locale))).toEqual({
        missing: [],
        extra: [],
        empty: [],
      });
    }
  );

  it("o idioma padrão não tem valores vazios", () => {
    expect(findEmptyMessages(reference)).toEqual([]);
  });

  it("não há arquivo de mensagens para idioma fora de `locales`", () => {
    const files = fs
      .readdirSync(MESSAGES_DIR)
      .map((name) => path.parse(name).name);

    expect(files.sort()).toEqual([...locales].sort());
  });
});
