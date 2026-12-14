"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, LayoutDashboard, MailOpen, Plus, Search } from "lucide-react";
import { ApplicationSheet } from "@/components/applications/application-sheet";
import {
  ApplicationsProvider,
  useApplications,
} from "@/components/applications/applications-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

// Only list pages that do something. Interviews, analytics and settings come later.
const NAVIGATION = [
  { title: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
  { title: "Candidatures", href: "/applications", icon: Briefcase },
  { title: "Lire un email", href: "/read-email", icon: MailOpen },
];

export function ShellLayout({ children }: { children: ReactNode }) {
  return (
    <ApplicationsProvider>
      <SidebarProvider>
        <Navigation />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <Notices />
          <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
        </div>
        <ApplicationSheet />
      </SidebarProvider>
    </ApplicationsProvider>
  );
}

function Navigation() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const { setEditor, status } = useApplications();

  return (
    <Sidebar className="border-r-0 shadow-lg">
      <SidebarHeader className="flex-row items-center gap-3 border-b border-gray-100 p-6">
        <div className="motion-gradient flex size-10 items-center justify-center rounded-xl shadow-lg">
          <Briefcase aria-hidden className="size-5 text-white" />
        </div>
        <div>
          <p className="text-xl font-bold tracking-tight text-gray-900">Motion</p>
          <p className="text-xs font-medium text-gray-500">Suivi de candidatures</p>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label="Navigation principale">
              <SidebarMenu className="gap-2">
                {NAVIGATION.map(({ title, href, icon: Icon }) => {
                  const isActive = pathname === href;
                  return (
                    <SidebarMenuItem key={href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className="h-10 rounded-xl border border-transparent px-4 font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 data-[active=true]:border-teal-200 data-[active=true]:bg-linear-to-r data-[active=true]:from-teal-50 data-[active=true]:to-teal-100 data-[active=true]:text-teal-700 data-[active=true]:shadow-sm"
                      >
                        <Link
                          href={href}
                          aria-current={isActive ? "page" : undefined}
                          onClick={() => setOpenMobile(false)}
                        >
                          <Icon />
                          <span>{title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
        <div className="mx-2 mt-4 rounded-xl border bg-white p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-lg bg-linear-to-r from-purple-400 to-pink-400">
              <Plus aria-hidden className="size-4 text-white" />
            </div>
            <p className="text-sm font-semibold text-gray-900">Actions rapides</p>
          </div>
          <Button
            className="motion-gradient-strong w-full shadow-lg hover:opacity-90"
            disabled={status !== "ready"}
            onClick={() => {
              setOpenMobile(false);
              setEditor({ mode: "create" });
            }}
          >
            Nouvelle candidature
          </Button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}

function TopBar() {
  const { query, setQuery, setEditor, status } = useApplications();

  return (
    <header className="flex items-center gap-4 border-b border-gray-100 bg-white/80 px-4 py-4 shadow-sm md:px-8">
      <SidebarTrigger aria-label="Afficher ou masquer le menu" />
      <div className="relative min-w-0 max-w-sm flex-1">
        <Search
          aria-hidden
          className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rechercher une candidature..."
          aria-label="Rechercher une candidature"
          className="h-10 rounded-xl bg-white/70 pl-10"
        />
      </div>
      <Button
        aria-label="Nouvelle candidature"
        // On larger screens, the same action is in the sidebar.
        className="motion-gradient-strong ml-auto md:hidden"
        disabled={status !== "ready"}
        onClick={() => setEditor({ mode: "create" })}
      >
        <Plus aria-hidden />
      </Button>
    </header>
  );
}

function Notices() {
  const { isDemo, setDemo, saveFailed } = useApplications();

  return (
    <>
      {isDemo && (
        <div className="bg-accent flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-sm md:px-8">
          <p>
            <strong>Mode démo.</strong> Ces candidatures sont fictives et tes essais ne sont pas
            enregistrés.
          </p>
          <Button size="sm" variant="outline" onClick={() => setDemo(false)}>
            Quitter la démo
          </Button>
        </div>
      )}
      {saveFailed && (
        <p role="alert" className="text-destructive border-b px-4 py-2 text-sm md:px-8">
          La dernière modification n&apos;a pas pu être enregistrée dans ce navigateur. Vérifie
          l&apos;espace disponible, puis réessaie.
        </p>
      )}
    </>
  );
}
