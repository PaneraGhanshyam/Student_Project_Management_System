"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, ChevronLeft, type LucideIcon, Sparkles } from "lucide-react";
import { useState } from "react";

export interface NavSection {
  label: string;
  items: { name: string; href: string; icon: LucideIcon }[];
}

interface SidebarProps {
  sections: NavSection[];
}

export default function Sidebar({ sections }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  // Determine correct dashboard home based on current role path
  const homeHref = pathname?.startsWith("/admin") ? "/admin/dashboard" 
                 : pathname?.startsWith("/guide") ? "/guide/dashboard" 
                 : pathname?.startsWith("/convener") ? "/convener/dashboard" 
                 : pathname?.startsWith("/expert") ? "/expert/dashboard" 
                 : "/dashboard";

  return (
    <nav className={`flex-shrink-0 bg-bg-sidebar flex flex-col h-full border-r border-white/[0.04] transition-all duration-300 relative ${collapsed ? "w-[68px]" : "w-[220px]"}`}>
      {/* Accent line at top */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-accent/40 to-transparent" />

      {/* Logo */}
      <div className={`h-14 flex items-center px-3 border-b border-white/[0.04] ${collapsed ? "justify-center" : "justify-between"}`}>
        {!collapsed ? (
          <>
            <Link href={homeHref} className="flex items-center gap-2.5">
              <div className="w-8 h-8 flex-shrink-0 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-bold text-white tracking-wide flex-shrink-0">SPMS</span>
            </Link>
            <button onClick={() => setCollapsed(true)} className="p-1 flex-shrink-0 rounded-md text-white/30 hover:text-white/60 hover:bg-white/[0.04] transition-all cursor-pointer">
              <ChevronLeft className="w-3.5 h-3.5 transition-transform duration-300" />
            </button>
          </>
        ) : (
          <button onClick={() => setCollapsed(false)} className="w-8 h-8 flex-shrink-0 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 mx-auto transition-transform hover:scale-105 cursor-pointer">
            <Sparkles className="w-4 h-4 text-white" />
          </button>
        )}
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-5">
        {sections.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <p className="text-[9px] font-bold text-white/20 uppercase tracking-[0.15em] px-3 mb-2">{section.label}</p>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isExactMatch = pathname === item.href;
                const hasMoreSpecificMatch = sections.some(s => s.items.some(other => pathname === other.href && other.href !== item.href && other.href.startsWith(item.href)));
                const isActive = isExactMatch || (pathname?.startsWith(`${item.href}/`) && !hasMoreSpecificMatch);
                
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href} title={collapsed ? item.name : undefined}
                    className={`flex items-center rounded-lg transition-all duration-200 group ${
                      collapsed ? "justify-center p-2.5 mx-1" : "px-3 py-2 gap-2.5"
                    } ${
                      isActive
                        ? "text-white shadow-lg shadow-indigo-500/20"
                        : "text-white/35 hover:text-white/70 hover:bg-white/[0.04]"
                    }`}
                    style={isActive ? { background: "var(--bg-sidebar-active)" } : undefined}
                  >
                    <Icon className={`flex-shrink-0 h-4 w-4 transition-transform duration-200 ${isActive ? "" : "group-hover:scale-110"}`} />
                    {!collapsed && <span className="text-[13px] font-medium truncate">{item.name}</span>}
                    {isActive && !collapsed && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Logout */}
      <div className="p-2 border-t border-white/[0.04]">
        <button onClick={() => { 
            localStorage.removeItem("token"); 
            localStorage.removeItem("user"); 
            document.cookie = "auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
            window.location.href = "/login"; 
          }}
          className={`w-full flex items-center rounded-lg text-white/25 hover:text-red-400 hover:bg-red-400/[0.08] transition-all cursor-pointer ${
            collapsed ? "justify-center p-2.5" : "px-3 py-2 gap-2.5"
          }`}>
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span className="text-[13px] font-medium">Sign Out</span>}
        </button>
      </div>
    </nav>
  );
}
