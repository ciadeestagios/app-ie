import { render, screen } from "@testing-library/react";

import { LocaleLink } from "@/components/ui/locale-link";

let search = "";
jest.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search),
}));

function hrefFor(href: string, query: string) {
  search = query;
  render(<LocaleLink href={href}>ir</LocaleLink>);
  return screen.getByRole("link", { name: "ir" }).getAttribute("href");
}

describe("LocaleLink", () => {
  it.each(["", "lang=pt", "lang=fr"])(
    "não muda o href sem lang ou com pt (%p)",
    (query) => {
      expect(hrefFor("/estagiarios", query)).toBe("/estagiarios");
    }
  );

  it.each(["en", "es"])("mantém lang=%s no link interno", (lang) => {
    expect(hrefFor("/", `lang=${lang}`)).toBe(`/?lang=${lang}`);
  });

  it("acrescenta o lang a um href que já tem query ou hash", () => {
    expect(hrefFor("/a?x=1#topo", "lang=en")).toBe("/a?x=1&lang=en#topo");
  });
});
