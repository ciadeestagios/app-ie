import { useTranslations } from "next-intl";

type WelcomeMessageProps = { name?: string | null };

/** Saudação da home: com o nome do usuário quando houver, sem ele quando não. */
function WelcomeMessage({ name }: WelcomeMessageProps) {
  const t = useTranslations("welcome");
  const trimmed = name?.trim();

  return (
    <h1 className="text-[28px] font-bold leading-9 text-foreground">
      {trimmed ? t("greetingWithName", { name: trimmed }) : t("greeting")}
    </h1>
  );
}

export { WelcomeMessage };
