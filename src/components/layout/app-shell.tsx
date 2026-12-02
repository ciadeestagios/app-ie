import type { ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";

/** Casca das telas: cabeçalho no topo, menu à esquerda e conteúdo ao lado. */
function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <div className="flex flex-1">
        <AppSidebar />
        <main className="flex-1 px-10 py-8">{children}</main>
      </div>
    </div>
  );
}

export { AppShell };
