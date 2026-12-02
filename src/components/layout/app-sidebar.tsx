"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { NavItem } from "@/components/layout/nav-item";
import { isItemActive, menuItems } from "@/lib/menu-items";

/** Menu lateral: itens de `menuItems` e o botão Sair. */
function AppSidebar() {
  const t = useTranslations("shell");
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col gap-8 border-b border-border bg-background pb-8 pt-8 md:w-[302px] md:self-start md:border-b-0 md:border-r md:pt-12">
      <nav aria-label={t("menuLabel")} className="pl-10">
        <ul>
          {menuItems.map((item) => (
            <li key={item.id}>
              <NavItem
                href={item.href}
                label={t(`menu.${item.labelKey}`)}
                icon={item.icon}
                active={isItemActive(item, pathname)}
              />
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t border-border px-10 py-2.5">
        {/* Provisório: a ação de sair entra com o card de login. */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-disabled="true"
          className="font-normal"
        >
          <LogOut aria-hidden className="size-3.5" />
          {t("signOut")}
        </Button>
      </div>
    </aside>
  );
}

export { AppSidebar };
