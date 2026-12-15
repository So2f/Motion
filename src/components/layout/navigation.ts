import { Briefcase, LayoutDashboard, MailOpen } from "lucide-react";

// Only list pages that do something. Interviews, analytics and settings come later.
export const NAVIGATION = [
  { title: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
  { title: "Candidatures", href: "/applications", icon: Briefcase },
  { title: "Import Gmail", href: "/gmail", icon: MailOpen },
];
