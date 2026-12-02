import { resolveLocale } from "@/i18n/locales";

describe("resolveLocale", () => {
  it.each([
    ["en", "en"],
    ["es", "es"],
    ["pt", "pt"],
    ["EN", "en"],
    [" es ", "es"],
    ["fr", "pt"],
    ["", "pt"],
    [null, "pt"],
    [undefined, "pt"],
  ])("%p vira %p", (input, expected) => {
    expect(resolveLocale(input)).toBe(expected);
  });
});
