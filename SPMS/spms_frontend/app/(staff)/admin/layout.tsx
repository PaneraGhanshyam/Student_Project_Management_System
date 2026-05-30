"use client";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import {
  LayoutDashboard,
  Folder,
  Users,
  GraduationCap,
  FolderKanban,
  FileText,
  Calendar,
  UserCheck,
  ShieldAlert,
  BarChart,
  UserCircle,
} from "lucide-react";
import type { NavSection } from "../../components/layouts/Sidebar";

const adminSections: NavSection[] = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Master Data",
    items: [
      { name: "Project Types", href: "/admin/project-types", icon: Folder },
      { name: "Staff", href: "/admin/staff", icon: Users },
      { name: "Students", href: "/admin/students", icon: GraduationCap },
    ],
  },
  {
    label: "Projects",
    items: [
      { name: "All Groups", href: "/admin/project-groups", icon: FolderKanban },
    ],
  },
  {
    label: "Monitoring",
    items: [
      { name: "Meetings", href: "/admin/meetings", icon: Calendar },
      { name: "Attendance", href: "/admin/attendance", icon: UserCheck },
      { name: "Reports", href: "/admin/reports", icon: BarChart },
    ],
  },
  {
    label: "Account",
    items: [
      { name: "My Profile", href: "/admin/profile", icon: UserCircle },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout sections={adminSections}>{children}</DashboardLayout>;
}
