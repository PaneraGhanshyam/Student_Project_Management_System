"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, Home } from "lucide-react";
import { useEffect, useState } from "react";

// Inline Button component to avoid complex relative import issues in generic Root layout areas
function NotFoundButton({ variant = "primary", icon, children, onClick, className = "" }: any) {
  const base = "inline-flex items-center justify-center font-semibold transition-all duration-200 cursor-pointer text-sm px-4 py-2.5 rounded-xl gap-2";
  const variants = {
    primary: "btn-gradient text-white",
    secondary: "bg-bg-tertiary text-text-primary hover:bg-bg-hover border border-border-primary hover:border-border-glow"
  };
  return (
    <button onClick={onClick} className={`${base} ${variants[variant as "primary"|"secondary"]} ${className}`}>
      {icon} {children}
    </button>
  );
}

export default function NotFound() {
  const [homeUrl, setHomeUrl] = useState("/login");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const user = JSON.parse(stored);
        const routes: Record<string, string> = { STUDENT: "/dashboard", ADMIN: "/admin/dashboard", GUIDE: "/guide/dashboard", CONVENER: "/convener/dashboard", EXPERT: "/expert/dashboard" };
        if (user.role && routes[user.role]) {
          setHomeUrl(routes[user.role]);
        }
      }
    } catch {}
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-bg-primary">
      {/* Animated background orbs */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px]">
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.15)_0,transparent_60%)] opacity-80" />
        </div>
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
      </div>

      <div className="relative z-10 w-full max-w-lg mx-4 animate-scale-in">
        <div className="absolute -inset-4 bg-gradient-to-r from-red-500/10 via-rose-500/10 to-orange-500/10 rounded-3xl blur-2xl opacity-80 pointer-events-none" />
        
        <div className="relative glass border border-border-primary rounded-3xl p-10 text-center shadow-2xl overflow-hidden card-3d">
          <div className="card-3d-inner">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 mx-auto flex items-center justify-center shadow-lg shadow-red-500/30 mb-8 animate-float">
              <AlertCircle className="w-10 h-10 text-white" />
            </div>
            
            <h1 className="text-8xl font-black mb-2 tracking-tighter" style={{ background: "linear-gradient(135deg, #ef4444, #be123c)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              404
            </h1>
            <h2 className="text-2xl font-bold text-text-primary tracking-tight mb-3">System Anomaly</h2>
            <p className="text-text-muted text-sm max-w-xs mx-auto mb-8 leading-relaxed font-medium">
              The sector you are navigating through is empty. The page either vanished into deep space or never existed.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <NotFoundButton variant="secondary" icon={<ArrowLeft className="w-4 h-4" />} onClick={() => window.history.back()} className="w-full sm:w-auto">
                Go Back
              </NotFoundButton>
              <Link href={homeUrl} className="w-full sm:w-auto">
                <NotFoundButton icon={<Home className="w-4 h-4" />} className="w-full">
                  Return to Dashboard
                </NotFoundButton>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
