"use client";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import { LayoutDashboard, Users, Calendar, ShieldAlert, UserCircle } from "lucide-react";
import type { NavSection } from "../../components/layouts/Sidebar";

const guideSections: NavSection[] = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", href: "/guide/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Projects",
    items: [
      { name: "Pending Approvals", href: "/guide/pending-projects", icon: ShieldAlert },
      { name: "My Groups", href: "/guide/project-groups", icon: Users },
    ],
  },
  {
    label: "Monitoring",
    items: [
      { name: "Meetings", href: "/guide/meetings", icon: Calendar },
      { name: "Mod Requests", href: "/guide/modification-requests", icon: ShieldAlert },
    ],
  },
  {
    label: "Account",
    items: [
      { name: "My Profile", href: "/guide/profile", icon: UserCircle },
    ],
  },
];

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout sections={guideSections}>{children}</DashboardLayout>;
}
