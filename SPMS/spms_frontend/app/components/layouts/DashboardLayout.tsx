"use client";

import Sidebar, { type NavSection } from "./Sidebar";
import Navbar from "./Navbar";
import { type ReactNode } from "react";

interface DashboardLayoutProps {
  sections: NavSection[];
  children: ReactNode;
}

export default function DashboardLayout({ sections, children }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary">
      <Sidebar sections={sections} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
