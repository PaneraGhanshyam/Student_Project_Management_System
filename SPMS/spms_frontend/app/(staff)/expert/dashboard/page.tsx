"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Spinner from "../../../components/ui/Spinner";
import { Users, ShieldAlert, FileText, CheckCircle, Clock, ChevronRight } from "lucide-react";

export default function ExpertDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ assignedGroups: 0, pendingReviews: 0, openRequests: 0, completedEvals: 0, awaitingFirstReview: 0 });

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };
        const pRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, h);
        const myId = pRes.data.staff_id;

        const gRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups`, h);
        const myGroups = (gRes.data || []).filter((g: any) => g.expert_staff_id === myId);

        let pendingReviews = 0, openRequests = 0, awaitingFirst = 0;
        for (const g of myGroups) {
          try {
            const rRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${g.project_group_id}/modification-requests`, h);
            const reqs = rRes.data || [];
            if (reqs.length === 0) awaitingFirst++;
            reqs.forEach((r: any) => {
              if (r.status === "UNDER_REVIEW") pendingReviews++;
              if (r.status === "OPEN" || r.status === "REOPENED") openRequests++;
            });
          } catch (e) {}
        }

        let completedEvals = 0;
        for (const g of myGroups) {
          try {
            const eRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${g.project_group_id}/evaluations`, h);
            completedEvals += (eRes.data || []).filter((e: any) => e.evaluation_status === "ACCEPTED").length;
          } catch (e) {}
        }

        setStats({ assignedGroups: myGroups.length, pendingReviews, openRequests, completedEvals, awaitingFirstReview: awaitingFirst });
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  const cards = [
    { title: "Assigned Groups", value: stats.assignedGroups, icon: Users, color: "indigo", link: "/expert/project-groups" },
    { title: "Pending Reviews", value: stats.pendingReviews, icon: Clock, color: "amber", link: "/expert/modification-requests" },
    { title: "Open Requests", value: stats.openRequests, icon: ShieldAlert, color: "danger", link: "/expert/modification-requests" },
    { title: "Completed Evaluations", value: stats.completedEvals, icon: CheckCircle, color: "emerald", link: "/expert/evaluations" },
    { title: "Awaiting First Review", value: stats.awaitingFirstReview, icon: FileText, color: "indigo", link: "/expert/project-groups" },
  ];

  const colorMap: Record<string, string> = { indigo: "border-t-indigo-500", amber: "border-t-amber-500", danger: "border-t-rose-500", emerald: "border-t-emerald-500" };
  const iconColorMap: Record<string, string> = { indigo: "text-indigo-400", amber: "text-amber-400", danger: "text-rose-400", emerald: "text-emerald-400" };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader title="Expert Dashboard" subtitle="Technical evaluation command center for your assigned project groups." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <Card key={i} className={`p-6 border-t-4 ${colorMap[c.color]} cursor-pointer hover:-translate-y-1 transition-all group`} onClick={() => router.push(c.link)}>
              <div className="flex justify-between items-start mb-4">
                <Icon className={`w-8 h-8 ${iconColorMap[c.color]}`} />
                <ChevronRight className="w-5 h-5 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="text-3xl font-black text-text-primary">{c.value}</h3>
              <p className="text-sm text-text-muted mt-1 font-medium">{c.title}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
