"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Spinner from "../../../components/ui/Spinner";
import { ShieldAlert, AlertTriangle } from "lucide-react";

export default function ConvenerModRequests() {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };
        const pRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, h);
        const myId = pRes.data.staff_id;
        const gRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups`, h);
        const myGroups = (gRes.data || []).filter((g: any) => g.convener_staff_id === myId);
        setGroups(myGroups);

        let all: any[] = [];
        for (const g of myGroups) {
          try {
            const rRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${g.project_group_id}/modification-requests`, h);
            all = [...all, ...(rRes.data || [])];
          } catch (e) {}
        }
        setRequests(all.sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime()));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  const isStuck = (r: any) => {
    if (r.status === "CLOSED") return false;
    const modified = new Date(r.modified || r.created).getTime();
    return Date.now() - modified > sevenDays;
  };

  const getStatusColor = (s: string) => {
    if (s === "CLOSED") return "success";
    if (s === "OPEN" || s === "REOPENED") return "danger";
    if (s === "UNDER_REVIEW") return "info";
    return "warning";
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader title="Modification Requests" subtitle="Read-only overview of all modification requests across assigned groups." />

      {requests.length === 0 ? (
        <Card className="p-10 text-center"><p className="text-text-muted">No modification requests found.</p></Card>
      ) : (
        <div className="space-y-3">
          {requests.map((r: any) => {
            const grp = groups.find((g: any) => g.project_group_id === r.project_group_id);
            const stuck = isStuck(r);
            return (
              <Card key={r.project_modification_request_id} className={`p-5 flex items-center justify-between ${stuck ? "border-l-4 border-l-rose-500" : ""}`}>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-text-primary font-bold">{r.request_title}</h3>
                    {stuck && <Badge variant="danger" className="text-[10px] flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Stuck &gt;7d</Badge>}
                  </div>
                  <p className="text-text-muted text-xs">{grp?.project_group_name || `GRP-${r.project_group_id}`} · {r.request_type} · {new Date(r.created).toLocaleDateString()}</p>
                </div>
                <Badge variant={getStatusColor(r.status)}>{r.status}</Badge>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
