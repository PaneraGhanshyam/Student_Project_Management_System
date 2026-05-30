"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, Users, User, ArrowRight, Sparkles } from "lucide-react";
import axios from "axios";

export default function LoginPage() {
  const [roleType, setRoleType] = useState<"STUDENT" | "STAFF">("STUDENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => { 
    setMounted(true); 
    try {
      const token = localStorage.getItem("token");
      const userStr = localStorage.getItem("user");
      if (token && userStr) {
        const user = JSON.parse(userStr);
        const routes: Record<string, string> = { STUDENT: "/dashboard", ADMIN: "/admin/dashboard", GUIDE: "/guide/dashboard", CONVENER: "/convener/dashboard", EXPERT: "/expert/dashboard" };
        if (user.role && routes[user.role]) {
          router.replace(routes[user.role]);
        }
      }
    } catch {}
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, { email, password, roleType });
      const { access_token, user } = res.data;
      localStorage.setItem("token", access_token);
      localStorage.setItem("user", JSON.stringify(user));
      // Set cookie for Next.js Middleware route protection
      document.cookie = `auth_token=${access_token}; path=/; max-age=86400; SameSite=Lax`;
      
      const routes: Record<string, string> = { STUDENT: "/dashboard", ADMIN: "/admin/dashboard", GUIDE: "/guide/dashboard", CONVENER: "/convener/dashboard", EXPERT: "/expert/dashboard" };
      router.push(routes[user.role] || "/dashboard");
    } catch (err: any) { setError(err.response?.data?.message || "Invalid email or password"); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-bg-primary">
      {/* Animated background orbs */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px]">
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,var(--accent-light)_0,transparent_60%)] opacity-80" />
        </div>
        <div className="absolute top-[10%] left-[15%] w-3 h-3 rounded-full bg-indigo-400/60" style={{ animation: "orbit 12s linear infinite" }} />
        <div className="absolute top-[30%] right-[20%] w-2 h-2 rounded-full bg-violet-400/50" style={{ animation: "orbit 18s linear infinite reverse" }} />
        <div className="absolute bottom-[20%] left-[30%] w-2 h-2 rounded-full bg-blue-400/40" style={{ animation: "orbit 15s linear infinite" }} />
        <div className="absolute top-[60%] right-[10%] w-1.5 h-1.5 rounded-full bg-purple-400/50" style={{ animation: "orbit 20s linear infinite reverse" }} />
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
      </div>

      {/* Login Card */}
      <div className={`w-full max-w-[420px] mx-4 relative z-10 transition-all duration-700 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
        {/* Glow behind card */}
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/20 via-violet-500/20 to-purple-500/20 rounded-3xl blur-2xl opacity-60" />

        <div className="relative glass border border-border-primary rounded-2xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="relative inline-block">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 mx-auto flex items-center justify-center shadow-lg animate-float" style={{ boxShadow: "0 0 40px rgba(99, 102, 241, 0.4)" }}>
                <Sparkles className="text-white w-8 h-8" />
              </div>
              <div className="absolute -inset-2 rounded-2xl animate-glow-pulse opacity-50" />
            </div>
            <h1 className="text-3xl font-black mt-6 tracking-tight">
              <span className="neon-text">SPMS</span>
            </h1>
            <p className="text-sm text-text-muted mt-1.5 font-medium">Student Project Management System</p>
          </div>

          {/* Role Toggle */}
          <div className="flex p-1 bg-bg-surface rounded-xl mb-6 border border-border-secondary">
            {(["STUDENT", "STAFF"] as const).map((role) => (
              <button key={role} onClick={() => setRoleType(role)}
                className={`flex-1 flex items-center justify-center py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 cursor-pointer ${
                  roleType === role
                    ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/25"
                    : "text-text-muted hover:text-text-primary"
                }`}>
                {role === "STUDENT" ? <User className="w-4 h-4 mr-2" /> : <Users className="w-4 h-4 mr-2" />}
                {role === "STUDENT" ? "Student" : "Staff"}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium px-4 py-3 rounded-xl flex items-center animate-scale-in">
                <span className="w-2 h-2 rounded-full bg-red-500 mr-2.5 animate-pulse" />{error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider ml-1">Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted group-focus-within:text-indigo-500 transition-colors">
                  <Mail className="h-4 w-4" />
                </div>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-bg-input border border-border-input rounded-xl focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all text-text-primary placeholder-text-muted text-sm font-medium shadow-sm"
                  placeholder={`Enter your ${roleType.toLowerCase()} email`} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider ml-1">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted group-focus-within:text-indigo-500 transition-colors">
                  <Lock className="h-4 w-4" />
                </div>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-bg-input border border-border-input rounded-xl focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all text-text-primary placeholder-text-muted text-sm font-medium shadow-sm"
                  placeholder="Enter your password" />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 btn-gradient rounded-xl font-bold text-sm tracking-wide flex items-center justify-center group disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer mt-2">
              {loading ? (
                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                <>Sign In <ArrowRight className="ml-2 h-4 w-4 opacity-80 group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-[11px] text-text-muted mt-6 font-medium">Powered by SPMS • Secure Authentication</p>
        </div>
      </div>
    </div>
  );
}
