import { Home, type LucideIcon } from "lucide-react";

export type MenuItem = {
  /** Identificador estável do item. */
  id: string;
  /** Caminho interno, sem `lang` (o `LocaleLink` cuida dele). */
  href: string;
  /** Chave do texto em `src/i18n/messages`, sob `shell.menu`. */
  labelKey: string;
  icon: LucideIcon;
};

/** Itens do menu lateral. Cada História registra o seu item aqui. */
export const menuItems: MenuItem[] = [
  { id: "home", href: "/", labelKey: "home", icon: Home },
];

/**
 * A raiz só fica ativa em `/`; os demais itens ficam ativos na própria rota e
 * nas rotas filhas (`/estagiarios` ativa em `/estagiarios/123`).
 */
export function isItemActive(
  item: Pick<MenuItem, "href">,
  pathname: string
): boolean {
  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
