import { useTranslations } from "next-intl";

import { Logo } from "@/components/ui/logo";

/** Cabeçalho da casca: fundo amarelo e logo, como no Figma. */
function AppHeader() {
  const t = useTranslations("shell");

  return (
    <header className="flex h-20 items-center bg-header px-6 md:h-[120px] md:px-10">
      <Logo alt={t("logoAlt")} />
    </header>
  );
}

export { AppHeader };
