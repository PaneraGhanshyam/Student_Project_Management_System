"use client";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import { LayoutDashboard, Users, FileText, ShieldAlert, UserCircle } from "lucide-react";
import type { NavSection } from "../../components/layouts/Sidebar";

const expertSections: NavSection[] = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", href: "/expert/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Projects",
    items: [
      { name: "Pending Approvals", href: "/expert/pending-projects", icon: ShieldAlert },
      { name: "My Groups", href: "/expert/project-groups", icon: Users },
    ],
  },
  {
    label: "Tasks",
    items: [
      { name: "Evaluations", href: "/expert/evaluations", icon: FileText },
      { name: "Mod Requests", href: "/expert/modification-requests", icon: ShieldAlert },
    ],
  },
  {
    label: "Account",
    items: [
      { name: "My Profile", href: "/expert/profile", icon: UserCircle },
    ],
  },
];

export default function ExpertLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout sections={expertSections}>{children}</DashboardLayout>;
}
