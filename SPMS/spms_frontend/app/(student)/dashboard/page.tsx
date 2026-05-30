"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../../components/ui/PageHeader";
import { Card } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import { Users, Calendar, AlertCircle, ArrowRight, Github, ShieldAlert, LayoutDashboard, Flag } from "lucide-react";
import Link from "next/link";
import Button from "../../components/ui/Button";

export default function StudentDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [projectCount, setProjectCount] = useState<number>(0);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [activeRequests, setActiveRequests] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const h = { headers: { Authorization: `Bearer ${token}` } };

        const profRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/students/profile`, h);
        const p = profRes.data;
        setProfile(p);

        if (p.project_groups && p.project_groups.length > 0) {
          setProjectCount(p.project_groups.length);
          
          // Fetch meetings for all groups
          const meetRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings`, h);
          const upcoming = (meetRes.data || [])
            .filter((m: any) => p.project_groups.includes(m.project_group_id) && new Date(m.meeting_datetime) > new Date())
            .sort((a: any, b: any) => new Date(a.meeting_datetime).getTime() - new Date(b.meeting_datetime).getTime());
          setMeetings(upcoming);

          // We'd have to aggregate modification requests if we had a global endpoint, 
          // or just show an aggregate. For simplicity we can leave activeRequests 0 or aggregate them.
          let totalRequests = 0;
          for (const gid of p.project_groups) {
             try {
               const reqRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${gid}/modification-requests`, h);
               totalRequests += (reqRes.data || []).filter((r: any) => r.status !== "CLOSED").length;
             } catch (e) {}
          }
          setActiveRequests(totalRequests);
        } else {
          setProjectCount(0);
        }
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Spinner className="text-indigo-600 dark:text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <PageHeader
        title={`Welcome back, ${profile?.student_name?.split(' ')[0] || "Student"}`}
        subtitle="Here's what's happening with your project setup today."
      />

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: "Enrolled Status", value: profile?.is_active ? "Active" : "Inactive", color: "from-blue-500 to-cyan-400", icon: <LayoutDashboard className="w-5 h-5" /> },
          { label: "Active Projects", value: projectCount.toString(), color: "from-violet-500 to-purple-400", icon: <Users className="w-5 h-5" /> },
          { label: "Mod Requests", value: activeRequests > 0 ? `${activeRequests} Pending` : "All Clear", color: activeRequests > 0 ? "from-orange-500 to-amber-400" : "from-emerald-500 to-teal-400", icon: <Flag className="w-5 h-5" /> },
          { label: "Next Meeting", value: meetings.length > 0 ? new Date(meetings[0].meeting_datetime).toLocaleDateString() : "None", color: "from-indigo-500 to-blue-500", icon: <Calendar className="w-5 h-5" /> },
        ].map((stat) => (
          <Card key={stat.label} className="p-5 relative overflow-hidden group hover:scale-[1.02] transition-transform">
            <div className={`absolute top-0 right-0 w-20 h-20 rounded-full bg-gradient-to-br ${stat.color} opacity-10 -translate-y-4 translate-x-4 group-hover:opacity-20 transition-opacity`} />
            <div className="relative z-10">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-text-primary mb-3`}>
                {stat.icon}
              </div>
              <p className="text-xs text-text-muted uppercase tracking-wider">{stat.label}</p>
              <p className={`text-lg font-bold mt-1 truncate ${stat.label === "Mod Requests" && activeRequests > 0 ? "text-orange-400" : "text-text-primary"}`}>{stat.value}</p>
            </div>
          </Card>
        ))}
      </div>



      {/* Bottom Grid */}
      {projectCount > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Meetings */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-400" />
                Upcoming Meetings
              </h3>
              <Link href="/meetings" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
                View all →
              </Link>
            </div>

            {meetings.length > 0 ? (
              <div className="space-y-3">
                {meetings.slice(0, 3).map((m: any) => (
                  <div key={m.project_meeting_id} className="p-4 rounded-xl bg-bg-surface border border-border hover:border-indigo-500/30 transition-colors flex justify-between items-center group/item">
                    <div>
                      <p className="text-text-primary font-medium">
                        {new Date(m.meeting_datetime).toLocaleDateString()} at{" "}
                        {new Date(m.meeting_datetime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                      <p className="text-sm text-text-muted mt-0.5 max-w-[200px] truncate">{m.meeting_purpose || "Regular check-in"}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 bg-bg-surface rounded-xl border border-border">
                <Calendar className="w-8 h-8 text-text-muted mx-auto mb-2 opacity-50" />
                <p className="text-text-muted">No upcoming meetings.</p>
              </div>
            )}
          </Card>

          {/* Quick Actions */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2 mb-5">
              <LayoutDashboard className="w-5 h-5 text-emerald-400" />
              Quick Access
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { href: "/project-groups/my-group", icon: <Users className="w-7 h-7" />, label: "My Groups Hub", hue: "indigo" },
                { href: "/modification-requests", icon: <ShieldAlert className="w-7 h-7" />, label: activeRequests > 0 ? `Mod Requests (${activeRequests})` : "Mod Requests", hue: "orange" },
                { href: "/attendance", icon: <UserCheck className="w-7 h-7" />, label: "My Attendance", hue: "blue" },
                { href: "/reports", icon: <BarChart className="w-7 h-7" />, label: "Weekly Submissions", hue: "violet" },
              ].map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className={`p-5 rounded-xl bg-bg-surface border border-border hover:border-${action.hue}-500/30 hover:bg-${action.hue}-500/10 transition-all group/act flex flex-col items-center justify-center text-center gap-3 relative`}
                >
                  {action.label.includes('(') && (
                    <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,1)] animate-pulse" />
                  )}
                  <span className={`text-text-muted group-hover/act:text-${action.hue}-400 transition-colors`}>
                    {action.icon}
                  </span>
                  <span className="text-sm font-medium text-text-primary">{action.label}</span>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-10 bg-bg-surface border border-border-secondary rounded-xl">
          <AlertCircle className="w-10 h-10 text-orange-400 mb-3" />
          <p className="text-text-primary font-medium mb-4">You are not part of any project group.</p>
          <Link href="/project-groups/register">
            <Button variant="primary" className="shadow-[0_0_20px_rgba(99,102,241,0.4)] px-8 py-3">
              Register a Project Proposal
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

// Just importing icons needed at the top of file:
import { BarChart, UserCheck } from "lucide-react";
