"use client";

import DashboardLayout from "../components/layouts/DashboardLayout";
import { LayoutDashboard, Users, Calendar, BarChart, ShieldAlert, UserCircle, UserPlus } from "lucide-react";
import type { NavSection } from "../components/layouts/Sidebar";

const studentSections: NavSection[] = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Project",
    items: [
      { name: "Register Project", href: "/project-groups/register", icon: UserPlus },
      { name: "My Group", href: "/project-groups/my-group", icon: Users },
      { name: "Meetings", href: "/meetings", icon: Calendar },
      { name: "Attendance", href: "/attendance", icon: Calendar },
    ],
  },
  {
    label: "Submissions",
    items: [
      { name: "Reports", href: "/reports", icon: BarChart },
      { name: "Requests", href: "/modification-requests", icon: ShieldAlert },
    ],
  },
  {
    label: "Account",
    items: [
      { name: "My Profile", href: "/profile", icon: UserCircle },
    ],
  },
];

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout sections={studentSections}>{children}</DashboardLayout>;
}
