"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Spinner from "../../../components/ui/Spinner";
import { Users, Calendar, ShieldAlert, AlertTriangle, CheckCircle, Activity } from "lucide-react";

export default function ConvenerDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalGroups: 0, byStatus: {} as Record<string, number>, noMeetingCount: 0, longGapCount: 0, openModRequests: 0, closedModRequests: 0 });

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };
        const pRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, h);
        const myId = pRes.data.staff_id;

        const gRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups`, h);
        const allGroups = (gRes.data || []).filter((g: any) => g.convener_staff_id === myId);

        const byStatus: Record<string, number> = {};
        allGroups.forEach((g: any) => { byStatus[g.project_status] = (byStatus[g.project_status] || 0) + 1; });

        const mRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings`, h);
        const allMeetings = mRes.data || [];
        const groupIds = allGroups.map((g: any) => g.project_group_id);
        const myMeetings = allMeetings.filter((m: any) => groupIds.includes(m.project_group_id));

        const groupsWithMeetings = new Set(myMeetings.map((m: any) => m.project_group_id));
        const noMeetingCount = allGroups.filter((g: any) => !groupsWithMeetings.has(g.project_group_id)).length;

        const now = Date.now();
        const fourteenDays = 14 * 24 * 60 * 60 * 1000;
        let longGapCount = 0;
        groupIds.forEach((gid: number) => {
          const gMeetings = myMeetings.filter((m: any) => m.project_group_id === gid);
          if (gMeetings.length > 0) {
            const latest = Math.max(...gMeetings.map((m: any) => new Date(m.meeting_datetime || m.scheduled_at).getTime()));
            if (now - latest > fourteenDays) longGapCount++;
          }
        });

        let openMod = 0, closedMod = 0;
        for (const g of allGroups) {
          try {
            const rRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${g.project_group_id}/modification-requests`, h);
            (rRes.data || []).forEach((r: any) => {
              if (r.status === "OPEN" || r.status === "REOPENED") openMod++;
              if (r.status === "CLOSED") closedMod++;
            });
          } catch (e) {}
        }

        setStats({ totalGroups: allGroups.length, byStatus, noMeetingCount, longGapCount, openModRequests: openMod, closedModRequests: closedMod });
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  const cards = [
    { title: "Assigned Groups", value: stats.totalGroups, icon: Users, color: "indigo", link: "/convener/project-groups" },
    { title: "No Meetings (RED)", value: stats.noMeetingCount, icon: AlertTriangle, color: "danger", link: "/convener/meetings" },
    { title: "Meeting Gap >14d", value: stats.longGapCount, icon: Calendar, color: "amber", link: "/convener/meetings" },
    { title: "Open Mod Requests", value: stats.openModRequests, icon: ShieldAlert, color: "danger", link: "/convener/modification-requests" },
    { title: "Closed Requests", value: stats.closedModRequests, icon: CheckCircle, color: "emerald", link: "/convener/modification-requests" },
  ];

  const colorMap: Record<string, string> = { indigo: "border-t-indigo-500 bg-indigo-500/10", danger: "border-t-rose-500 bg-rose-500/10", amber: "border-t-amber-500 bg-amber-500/10", emerald: "border-t-emerald-500 bg-emerald-500/10" };
  const iconColorMap: Record<string, string> = { indigo: "text-indigo-400", danger: "text-rose-400", amber: "text-amber-400", emerald: "text-emerald-400" };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader title="Convener Dashboard" subtitle="Read-only oversight of all assigned project groups and academic discipline." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <Card key={i} className={`p-6 border-t-4 ${colorMap[c.color]} cursor-pointer hover:-translate-y-1 transition-all`} onClick={() => router.push(c.link)}>
              <div className="flex justify-between items-start mb-4">
                <Icon className={`w-8 h-8 ${iconColorMap[c.color]}`} />
              </div>
              <h3 className="text-3xl font-black text-text-primary">{c.value}</h3>
              <p className="text-sm text-text-muted mt-1 font-medium">{c.title}</p>
            </Card>
          );
        })}
      </div>

      {Object.keys(stats.byStatus).length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2"><Activity className="w-5 h-5 text-indigo-400" /> Projects by Status</h3>
          <div className="flex flex-wrap gap-3">
            {Object.entries(stats.byStatus).map(([status, count]) => (
              <Badge key={status} variant={status === "COMPLETED" ? "success" : status === "IN_PROGRESS" ? "info" : "warning"} className="px-4 py-2 text-sm">
                {status}: {count}
              </Badge>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
