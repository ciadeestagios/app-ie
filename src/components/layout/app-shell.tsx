import type { ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";

/** Casca das telas: cabeçalho no topo, menu à esquerda e conteúdo ao lado. */
function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-page">
      <AppHeader />
      <div className="flex flex-1 flex-col md:flex-row">
        <AppSidebar />
        <main className="flex-1 px-6 py-8 md:px-10">{children}</main>
      </div>
    </div>
  );
}

export { AppShell };
