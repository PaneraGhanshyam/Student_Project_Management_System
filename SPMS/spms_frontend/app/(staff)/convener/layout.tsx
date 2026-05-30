"use client";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import { LayoutDashboard, Users, Calendar, ShieldAlert, UserCheck, BarChart, UserCircle } from "lucide-react";
import type { NavSection } from "../../components/layouts/Sidebar";

const convenerSections: NavSection[] = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", href: "/convener/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Projects",
    items: [
      { name: "Pending Approvals", href: "/convener/pending-projects", icon: ShieldAlert },
      { name: "All Groups", href: "/convener/project-groups", icon: Users },
    ],
  },
  {
    label: "Monitoring",
    items: [
      { name: "Meetings", href: "/convener/meetings", icon: Calendar },
      { name: "Mod Requests", href: "/convener/modification-requests", icon: ShieldAlert },
      { name: "Attendance", href: "/convener/attendance", icon: UserCheck },
      { name: "Reports", href: "/convener/reports", icon: BarChart },
    ],
  },
  {
    label: "Account",
    items: [
      { name: "My Profile", href: "/convener/profile", icon: UserCircle },
    ],
  },
];

export default function ConvenerLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout sections={convenerSections}>{children}</DashboardLayout>;
}
