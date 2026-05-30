"use client";

import { useTheme } from "../ThemeProvider";
import { Sun, Moon, UserCircle } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed);
        // If name is missing from legacy tokens, fetch it invisibly
        if (!parsed.name && !parsed.staff_name && parsed.role && parsed.role !== "STUDENT") {
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, { 
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } 
          }).then(res => {
            if (res.data?.staff_name) {
              const updated = { ...parsed, name: res.data.staff_name };
              setUser(updated);
              localStorage.setItem("user", JSON.stringify(updated));
            }
          }).catch(() => {});
        } else if (!parsed.name && !parsed.staff_name && parsed.role === "STUDENT") {
          // Fallback for students if needed, or just use email
          const updated = { ...parsed, name: parsed.email?.split('@')[0] || "Student" };
          setUser(updated);
        }
      }
    } catch {}
  }, []);

  return (
    <header className="h-14 flex items-center justify-between px-6 glass-strong flex-shrink-0 border-b border-border-primary z-10">
      <div />
      <div className="flex items-center gap-2">
        {/* Theme Toggle - animated */}
        <button onClick={toggleTheme}
          className="relative p-2 rounded-xl text-text-muted hover:text-accent hover:bg-accent-light transition-all duration-300 cursor-pointer group"
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}>
          <div className="relative">
            {theme === "light" ? (
              <Moon className="w-4 h-4 transition-transform group-hover:rotate-12" />
            ) : (
              <Sun className="w-4 h-4 transition-transform group-hover:rotate-90" />
            )}
          </div>
        </button>

        {/* User */}
        <Link href={
          user?.role === "ADMIN" ? "/admin/profile" : 
          user?.role === "GUIDE" ? "/guide/profile" : 
          user?.role === "CONVENER" ? "/convener/profile" : 
          user?.role === "EXPERT" ? "/expert/profile" : 
          "/profile"
        } className="flex items-center gap-2.5 pl-3 ml-1 border-l border-border-primary hover:opacity-80 transition-opacity cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-indigo-500/20">
            {user?.name?.charAt(0) || user?.staff_name?.charAt(0) || "U"}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-bold text-text-primary leading-tight">{user?.name || user?.staff_name || "User"}</p>
            <p className="text-[10px] text-text-muted font-semibold uppercase tracking-wider">{user?.staff_role || user?.role || "—"}</p>
          </div>
        </Link>
      </div>
    </header>
  );
}
