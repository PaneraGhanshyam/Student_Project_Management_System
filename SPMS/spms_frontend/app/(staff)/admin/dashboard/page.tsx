"use client";

import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { GraduationCap, Users, FolderKanban, FileWarning, Calendar, TrendingUp, ArrowRight, BarChart, Activity, Sparkles } from "lucide-react";
import Link from "next/link";

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let start = 0;
    const duration = 800;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value]);
  return <span ref={ref} className="tabular-nums">{display}</span>;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ totalStudents: 0, totalStaff: 0, pendingApprovals: 0, activeProjects: 0, totalMeetings: 0, completedMeetings: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { Authorization: `Bearer ${token}` };
        const [stu, sta, grp, mtg] = await Promise.all([
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/students`, { headers: h }),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff`, { headers: h }),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups`, { headers: h }),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings`, { headers: h }),
        ]);
        const groups = grp.data || [], meetings = mtg.data || [];
        setStats({
          totalStudents: stu.data?.length || 0, totalStaff: sta.data?.length || 0,
          pendingApprovals: groups.filter((g: any) => g.project_status === "CREATED" || g.project_status === "PENDING").length,
          activeProjects: groups.filter((g: any) => g.project_status === "APPROVED" || g.project_status === "IN_PROGRESS").length,
          totalMeetings: meetings.length,
          completedMeetings: meetings.filter((m: any) => m.meeting_status === "COMPLETED").length,
        });
      } catch (err: any) { if (err.response?.status === 401) window.location.href = "/login"; }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="flex-1 flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center animate-float" style={{ boxShadow: "0 0 40px rgba(99,102,241,0.3)" }}>
          <Activity className="w-6 h-6 text-text-primary animate-spin" />
        </div>
        <p className="text-sm text-text-muted font-medium">Loading system metrics...</p>
      </div>
    </div>
  );

  const kpis = [
    { label: "Students", value: stats.totalStudents, icon: GraduationCap, href: "/admin/students", gradient: "from-blue-500 to-cyan-500", shadow: "shadow-blue-500/20" },
    { label: "Staff", value: stats.totalStaff, icon: Users, href: "/admin/staff", gradient: "from-indigo-500 to-violet-500", shadow: "shadow-indigo-500/20" },
    { label: "Active Projects", value: stats.activeProjects, icon: FolderKanban, href: "/admin/project-groups", gradient: "from-emerald-500 to-teal-500", shadow: "shadow-emerald-500/20" },
    { label: "Pending", value: stats.pendingApprovals, icon: FileWarning, href: "/admin/project-groups/approvals", gradient: "from-amber-500 to-orange-500", shadow: "shadow-amber-500/20" },
    { label: "Meetings", value: stats.totalMeetings, icon: Calendar, href: "/admin/meetings", gradient: "from-purple-500 to-pink-500", shadow: "shadow-purple-500/20" },
    { label: "Completed", value: stats.completedMeetings, icon: TrendingUp, href: "/admin/meetings", gradient: "from-teal-500 to-green-500", shadow: "shadow-teal-500/20" },
  ];

  const actions = [
    { label: "Manage Staff", href: "/admin/staff", icon: Users },
    { label: "Manage Students", href: "/admin/students", icon: GraduationCap },
    { label: "Project Types", href: "/admin/project-types", icon: FolderKanban },
    { label: "Analytics", href: "/admin/reports", icon: BarChart },
  ];

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25 animate-float">
          <Sparkles className="w-6 h-6 text-text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-text-primary tracking-tight">System Dashboard</h1>
          <p className="text-sm text-text-muted mt-0.5">Welcome back, Admin. Here is your system overview.</p>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 stagger-children">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card-3d">
              <div className="card-3d-inner glass rounded-xl p-5 glow-border">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${kpi.gradient} shadow-lg ${kpi.shadow}`}>
                    <Icon className="w-5 h-5 text-text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[11px] font-bold text-text-muted uppercase tracking-wider">{kpi.label}</p>
                    <p className="text-3xl font-black text-text-primary mt-0.5">
                      <AnimatedNumber value={kpi.value} />
                    </p>
                  </div>
                </div>
                <Link href={kpi.href} className="mt-4 pt-3 border-t border-border-secondary flex items-center text-xs font-semibold text-accent hover:text-accent-hover group transition-all">
                  View details <ArrowRight className="ml-1 w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="glass rounded-xl p-6 glow-border">
        <h2 className="text-sm font-black text-text-primary mb-4 flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-indigo-500 to-violet-500" />
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 stagger-children">
          {actions.map((a) => {
            const Icon = a.icon;
            return (
              <Link key={a.label} href={a.href} className="card-3d group">
                <div className="card-3d-inner flex items-center gap-3 p-4 rounded-xl border border-border-primary bg-bg-secondary hover:border-accent/30 transition-all">
                  <div className="p-2 rounded-lg bg-accent-light group-hover:bg-accent group-hover:shadow-lg group-hover:shadow-accent/20 transition-all duration-300">
                    <Icon className="w-4 h-4 text-accent group-hover:text-text-primary transition-colors" />
                  </div>
                  <span className="text-sm font-semibold text-text-secondary group-hover:text-text-primary transition-colors">{a.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
