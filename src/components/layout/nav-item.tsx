import type { LucideIcon } from "lucide-react";

import { LocaleLink } from "@/components/ui/locale-link";
import { cn } from "@/lib/utils";

type NavItemProps = {
  href: string;
  label: string;
  icon: LucideIcon;
  active?: boolean;
};

/** Item do menu lateral: ícone e texto, com o estado ativo do Figma. */
function NavItem({ href, label, icon: Icon, active = false }: NavItemProps) {
  return (
    <LocaleLink
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-2.5 px-6 text-sm leading-[22px] transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        active
          ? "border-r-[3px] border-primary bg-accent text-primary"
          : "text-black/85"
      )}
    >
      <Icon aria-hidden className="size-3.5 shrink-0" />
      {label}
    </LocaleLink>
  );
}

export { NavItem };
