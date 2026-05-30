"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Spinner from "../../../components/ui/Spinner";
import { LayoutDashboard, Users, Clock, ShieldAlert, ChevronRight, Activity } from "lucide-react";

export default function GuideDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    pendingGroupsCount: 0,
    activeGroupsCount: 0,
    openModRequestsCount: 0
  });
  const [recentMods, setRecentMods] = useState<any[]>([]);
  const [recentMeetings, setRecentMeetings] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };
        
        const pRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, h);
        const myStaffId = pRes.data.staff_id;

        const [pendingRes, myGroupsRes] = await Promise.all([
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups?status=CREATED`, h),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups?guideId=${myStaffId}`, h)
        ]);

        const myGroups = myGroupsRes.data || [];
        
        let totalOpenMods = 0;
        let allMods: any[] = [];
        let allMeetings: any[] = [];

        for (const g of myGroups) {
          try {
             const [mRes, meetRes] = await Promise.all([
               axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${g.project_group_id}/modification-requests`, h),
               axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings?groupId=${g.project_group_id}`, h)
             ]);
             
             const mods = mRes.data || [];
             const meets = meetRes.data || [];

             const openMods = mods.filter((r: any) => r.status === "OPEN" || r.status === "REOPENED");
             totalOpenMods += openMods.length;

             allMods.push(...mods.map((m: any) => ({ ...m, group_name: g.project_group_name })));
             allMeetings.push(...meets.map((m: any) => ({ ...m, group_name: g.project_group_name })));
          } catch(e) {}
        }

        setStats({
          pendingGroupsCount: (pendingRes.data || []).length,
          activeGroupsCount: myGroups.length,
          openModRequestsCount: totalOpenMods
        });

        allMods.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
        allMeetings.sort((a, b) => new Date(b.meeting_datetime || 0).getTime() - new Date(a.meeting_datetime || 0).getTime());

        setRecentMods(allMods.slice(0, 5));
        setRecentMeetings(allMeetings.slice(0, 5));

      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;
  }

  const statCards = [
    {
      title: "Pending Approvals",
      value: stats.pendingGroupsCount,
      icon: Clock,
      color: "amber",
      link: "/guide/pending-projects",
      desc: "Student project proposals waiting for a Guide."
    },
    {
      title: "My Cohorts",
      value: stats.activeGroupsCount,
      icon: Users,
      color: "indigo",
      link: "/guide/project-groups",
      desc: "Project groups officially assigned under your name."
    },
    {
      title: "Action Required",
      value: stats.openModRequestsCount,
      icon: ShieldAlert,
      color: "danger",
      link: "/guide/modification-requests",
      desc: "Open modification requests from your groups."
    }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader 
        title="Command Center" 
        subtitle="Overview of your responsibilities, assigned groups, and pending tasks." 
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((s, idx) => {
          const Icon = s.icon;
          const bgColors = {
            amber: "bg-amber-500/10 border-amber-500/20 text-amber-500",
            indigo: "bg-indigo-500/10 border-indigo-500/20 text-indigo-400",
            danger: "bg-danger/10 border-danger/20 text-danger"
          };
          const borderColors = {
            amber: "border-t-amber-500",
            indigo: "border-t-indigo-500",
            danger: "border-t-danger"
          };

          return (
            <Card 
              key={idx} 
              className={`p-6 border-t-4 ${borderColors[s.color as keyof typeof borderColors]} flex flex-col justify-between cursor-pointer hover:-translate-y-1 hover:shadow-lg transition-all group`}
              onClick={() => router.push(s.link)}
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center border ${bgColors[s.color as keyof typeof bgColors]}`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <ChevronRight className="w-5 h-5 text-text-muted opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="text-4xl font-black text-text-primary mb-2">{s.value}</h3>
                <h4 className="text-lg font-bold text-text-primary mb-2">{s.title}</h4>
                <p className="text-sm text-text-muted">{s.desc}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-text-primary">Recent Modification Requests</h3>
            <button onClick={() => router.push('/guide/modification-requests')} className="text-sm text-accent hover:underline">View All</button>
          </div>
          <div className="space-y-3">
            {recentMods.length === 0 ? (
              <p className="text-sm text-text-muted italic py-4 text-center">No modification requests found.</p>
            ) : (
              recentMods.map((mod, idx) => (
                <div key={idx} className="p-3 bg-bg-surface border border-border-secondary rounded-xl hover:border-accent/30 transition-colors cursor-pointer" onClick={() => router.push(`/guide/modification-requests/${mod.request_id}`)}>
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-text-primary text-sm line-clamp-1">{mod.request_title}</h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      mod.status === 'OPEN' || mod.status === 'REOPENED' ? 'bg-amber-500/10 text-amber-500' :
                      mod.status === 'UNDER_REVIEW' ? 'bg-indigo-500/10 text-indigo-500' :
                      mod.status === 'CLOSED' ? 'bg-emerald-500/10 text-emerald-500' :
                      'bg-bg-tertiary text-text-muted'
                    }`}>
                      {mod.status}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mb-2">{mod.group_name}</p>
                  <p className="text-[10px] text-text-secondary">{new Date(mod.created_at).toLocaleDateString()}</p>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-text-primary">Recent Meetings</h3>
            <button onClick={() => router.push('/guide/meetings')} className="text-sm text-accent hover:underline">View All</button>
          </div>
          <div className="space-y-3">
            {recentMeetings.length === 0 ? (
              <p className="text-sm text-text-muted italic py-4 text-center">No meetings scheduled.</p>
            ) : (
              recentMeetings.map((meet, idx) => (
                <div key={idx} className="p-3 bg-bg-surface border border-border-secondary rounded-xl hover:border-accent/30 transition-colors cursor-pointer" onClick={() => router.push(`/guide/meetings/${meet.project_meeting_id}`)}>
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-text-primary text-sm line-clamp-1">{meet.meeting_purpose}</h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      meet.meeting_status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                    }`}>
                      {meet.meeting_status}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mb-2">{meet.group_name}</p>
                  <p className="text-[10px] text-text-secondary">{new Date(meet.meeting_datetime).toLocaleString()}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
