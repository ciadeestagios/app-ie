import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";

import { AppShell } from "@/components/layout/app-shell";
import pt from "@/i18n/messages/pt.json";

let pathname = "/";
let search = "";
jest.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useSearchParams: () => new URLSearchParams(search),
}));

function setup() {
  render(
    <NextIntlClientProvider locale="pt" messages={pt}>
      <AppShell>
        <p>conteúdo</p>
      </AppShell>
    </NextIntlClientProvider>
  );
}

describe("AppShell", () => {
  beforeEach(() => {
    pathname = "/";
    search = "";
  });

  it("exibe o logo, o conteúdo e só os itens Início e Sair", () => {
    setup();

    expect(screen.getByAltText("Companhia de Estágios")).toBeInTheDocument();
    expect(screen.getByText("conteúdo")).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Sair" })).toBeInTheDocument();
  });

  it("deixa Início ativo em /", () => {
    pathname = "/";
    setup();

    expect(screen.getByRole("link", { name: "Início" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("não deixa Início ativo em outra rota", () => {
    pathname = "/outra";
    setup();

    expect(screen.getByRole("link", { name: "Início" })).not.toHaveAttribute(
      "aria-current"
    );
  });

  it("mantém o lang da URL no link do menu", () => {
    pathname = "/";
    search = "lang=es";
    setup();

    expect(screen.getByRole("link", { name: "Início" })).toHaveAttribute(
      "href",
      "/?lang=es"
    );
  });
});
