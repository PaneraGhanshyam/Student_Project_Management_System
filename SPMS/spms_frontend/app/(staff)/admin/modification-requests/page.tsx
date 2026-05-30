"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Spinner from "../../../components/ui/Spinner";
import { ShieldAlert, AlertTriangle } from "lucide-react";

export default function AdminModRequests() {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };
        const gRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups`, h);
        const allGroups = gRes.data || [];
        setGroups(allGroups);

        let all: any[] = [];
        for (const g of allGroups) {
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

  const sevenDays = 7 * 86400000;
  const isStuck = (r: any) => r.status !== "CLOSED" && (Date.now() - new Date(r.modified || r.created).getTime() > sevenDays);
  const getStatusColor = (s: string) => s === "CLOSED" ? "success" : (s === "OPEN" || s === "REOPENED") ? "danger" : s === "UNDER_REVIEW" ? "info" : "warning";

  // Analytics
  const byStatus: Record<string, number> = {};
  const byType: Record<string, number> = {};
  requests.forEach(r => { byStatus[r.status] = (byStatus[r.status] || 0) + 1; byType[r.request_type] = (byType[r.request_type] || 0) + 1; });

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader title="Modification Requests Monitor" subtitle="System-wide read-only view of all modification requests." />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(byStatus).map(([status, count]) => (
          <Card key={status} className="p-4 text-center">
            <Badge variant={getStatusColor(status)} className="mb-2">{status}</Badge>
            <p className="text-2xl font-black text-text-primary">{count}</p>
          </Card>
        ))}
      </div>

      {Object.keys(byType).length > 0 && (
        <Card className="p-4 flex gap-3 flex-wrap">
          <span className="text-text-muted text-sm font-bold">By Type:</span>
          {Object.entries(byType).map(([type, count]) => (
            <Badge key={type} variant="neutral" className="text-sm">{type}: {count}</Badge>
          ))}
        </Card>
      )}

      <Card className="p-6 space-y-3">
        {requests.length === 0 ? <p className="text-text-muted text-center py-4">No modification requests.</p> : requests.slice(0, 100).map((r: any) => {
          const grp = groups.find((g: any) => g.project_group_id === r.project_group_id);
          const stuck = isStuck(r);
          return (
            <div key={r.project_modification_request_id} className={`flex items-center justify-between p-4 bg-bg-surface border border-border-secondary rounded-lg ${stuck ? "border-l-4 border-l-rose-500" : ""}`}>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-text-primary font-bold">{r.request_title}</span>
                  {stuck && <Badge variant="danger" className="text-[10px] flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Stuck</Badge>}
                </div>
                <p className="text-text-muted text-xs">{grp?.project_group_name || `GRP-${r.project_group_id}`} · {r.request_type} · {new Date(r.created).toLocaleDateString()}</p>
              </div>
              <Badge variant={getStatusColor(r.status)}>{r.status}</Badge>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
