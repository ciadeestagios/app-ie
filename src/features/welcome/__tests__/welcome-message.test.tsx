import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";

import { WelcomeMessage } from "@/features/welcome/welcome-message";
import en from "@/i18n/messages/en.json";
import pt from "@/i18n/messages/pt.json";

function setup(name?: string | null, locale = "pt", messages = pt) {
  render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <WelcomeMessage name={name} />
    </NextIntlClientProvider>
  );
  return screen.getByRole("heading", { level: 1 });
}

describe("WelcomeMessage", () => {
  it("exibe a saudação com o nome", () => {
    expect(setup("Ana")).toHaveTextContent("Bem-vindo(a), Ana");
  });

  it.each([undefined, null, "", "   "])(
    "exibe só a saudação sem nome (%p)",
    (name) => {
      expect(setup(name)).toHaveTextContent(/^Bem-vindo\(a\)$/);
    }
  );

  it("usa o idioma ativo", () => {
    expect(setup("Ana", "en", en as typeof pt)).toHaveTextContent(
      "Welcome, Ana"
    );
  });
});
