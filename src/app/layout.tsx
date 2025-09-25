'use client'

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { 
  LayoutDashboard, 
  Briefcase, 
  Calendar, 
  BarChart3, 
  Settings,
  Bell,
  Search,
  Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
  SidebarRail,
} from "@/components/ui/sidebar";
import { createPageUrl } from "@/utils";
import "./globals.css";

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: LayoutDashboard,
  },
  {
    title: "Candidatures", 
    url: createPageUrl("Candidatures"),
    icon: Briefcase,
  },
  {
    title: "Entretiens",
    url: createPageUrl("Entretiens"),
    icon: Calendar,
  },
  {
    title: "Statistiques",
    url: createPageUrl("Statistiques"),
    icon: BarChart3,
  },
  {
    title: "Paramètres",
    url: createPageUrl("Parametres"),
    icon: Settings,
  },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <style>
        {`
          :root {
            --sidebar-width: 280px;
            --primary-turquoise: #14B8A6;
            --primary-turquoise-light: #5EEAD4;
            --primary-turquoise-dark: #0F766E;
            --gray-50: #FAFAFA;
            --gray-100: #F5F5F5;
            --gray-200: #E5E5E5;
            --gray-900: #171717;
          }
          
          body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            background: linear-gradient(135deg, #FAFAFA 0%, #F5F5F5 100%);
          }
          
          .motion-gradient {
            background: linear-gradient(135deg, var(--primary-turquoise) 0%, var(--primary-turquoise-light) 100%);
          }
          
          .glass-effect {
            backdrop-filter: blur(12px);
            background: rgba(255, 255, 255, 0.8);
            border: 1px solid rgba(255, 255, 255, 0.2);
          }
          
          .hover-lift {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }
          
          .hover-lift:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 25px -5px rgba(0, 0, 0, 0.1);
          }
        `}
      </style>
      <div className="min-h-svh flex w-full overflow-hidden">
        <Sidebar className="glass-effect border-r-0 shadow-lg">
          <SidebarHeader className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 motion-gradient rounded-xl flex items-center justify-center shadow-lg">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 tracking-tight">Motion</h2>
                <p className="text-xs text-gray-500 font-medium">Suivi de candidatures</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-4">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-2">
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`
                          hover-lift rounded-xl py-3 px-4 font-medium transition-all duration-300
                          ${pathname === item.url 
                            ? 'bg-gradient-to-r from-teal-50 to-teal-100 text-teal-700 shadow-sm border border-teal-200' 
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          }
                        `}
                      >
                        <Link href={item.url} className="flex items-center gap-3">
                          <item.icon className="w-5 h-5" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <div className="mt-8 px-4">
              <div className="glass-effect rounded-xl p-4 border">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-lg flex items-center justify-center">
                    <Plus className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-semibold text-gray-900">Actions rapides</span>
                </div>
                <Button className="w-full motion-gradient text-white hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-xl">
                  Nouvelle candidature
                </Button>
              </div>
            </div>
          </SidebarContent>
        </Sidebar>
        <SidebarRail />

        <main className="flex-1 flex min-w-0 flex-col">
          {/* Header avec notifications */}
          <header className="glass-effect border-b border-gray-100 px-8 py-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="hover:bg-gray-100" />
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Rechercher une candidature..."
                    className="pl-10 pr-4 py-2 bg-white/70 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-300 w-80"
                  />
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-100">
                    <Bell className="w-5 h-5 text-gray-600" />
                  </Button>
                  <Badge className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs px-1.5 py-0.5 min-w-0 h-5 rounded-full">
                    3
                  </Badge>
                </div>
                <div className="w-8 h-8 motion-gradient rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white font-semibold text-sm">JD</span>
                </div>
              </div>
            </div>
          </header>

          {/* Contenu principal */}
          <div className="flex-1 overflow-auto p-8">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}