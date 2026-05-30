"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import PageHeader from "../../components/ui/PageHeader";
import { Card } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import Button from "../../components/ui/Button";
import PendingApprovalLock from "../../components/ui/PendingApprovalLock";
import { ShieldAlert, CheckCircle, Clock, ChevronRight, MessageSquare } from "lucide-react";

export default function StudentModificationRequests() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [groupId, setGroupId] = useState<number | null>(null);
  const [group, setGroup] = useState<any>(null); // Added group state

  const fetchRequests = async (myGroupId: number) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${myGroupId}/modification-requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRequests(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const pRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/students/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const myGroupId = pRes.data.project_group_id;
        setGroupId(myGroupId);
        setGroup(pRes.data.project_group); // Set group state
        if (myGroupId) await fetchRequests(myGroupId);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center mt-20">
        <Spinner className="text-indigo-400" />
      </div>
    );
  }

  if (group?.project_status === "CREATED") {
    return <PendingApprovalLock />;
  }

  if (group?.project_status === "REJECTED") {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4 animate-in fade-in zoom-in duration-500">
        <Card className="max-w-md w-full p-8 text-center border-t-4 border-t-red-500 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-red-500/10 to-transparent opacity-50"></div>
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mb-6">
              <ShieldAlert className="w-10 h-10 text-red-400" />
            </div>
            <h2 className="text-2xl font-bold text-text-primary mb-3">Project Rejected</h2>
            <p className="text-text-muted text-sm leading-relaxed">
              Your project proposal has been <strong className="text-red-400">REJECTED</strong> by a faculty member. Modification requests are disabled for rejected projects.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN": return "danger";
      case "IN_PROGRESS": return "info";
      case "UNDER_REVIEW": return "warning";
      case "REOPENED": return "danger";
      case "CLOSED": return "success";
      default: return "neutral";
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <PageHeader
        title="Modification Requests"
        subtitle="Review and action structural or code changes requested by your Guide or Expert."
      />

      {!groupId ? (
        <Card className="p-10 text-center flex flex-col items-center">
          <ShieldAlert className="w-12 h-12 text-orange-400 mb-4" />
          <h3 className="text-xl text-text-primary font-bold">No Group</h3>
          <p className="text-text-muted mt-2">Join a project group to see modification requests.</p>
        </Card>
      ) : requests.length === 0 ? (
        <Card className="p-12 text-center flex flex-col items-center border border-dashed border-border-primary bg-transparent">
          <CheckCircle className="w-14 h-14 text-emerald-500/50 mb-4" />
          <h3 className="text-xl text-text-primary font-bold">All Clear</h3>
          <p className="text-text-muted mt-2">No modification requests for your group.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {requests.map((r: any) => (
            <Card key={r.modification_request_id} className={`p-6 border-l-4 overflow-hidden relative group/req ${r.status === 'CLOSED' ? 'border-l-emerald-500 opacity-75' : r.status === 'OPEN' || r.status === 'REOPENED' ? 'border-l-red-500' : 'border-l-orange-500'}`}>
              <div className="absolute right-0 top-0 bottom-0 w-64 bg-gradient-to-l from-bg-tertiary to-transparent pointer-events-none" />

              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-text-primary">{r.request_title}</h3>
                    <Badge variant={getStatusColor(r.status)}>{r.status}</Badge>
                    {r.request_type && <Badge variant="neutral">{r.request_type}</Badge>}
                  </div>

                  <p className="text-text-secondary text-sm bg-bg-surface p-4 rounded-lg border border-border-secondary line-clamp-2">
                    {r.request_description}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-text-muted">
                    <span className="flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" /> Staff ID: {r.raised_by_staff_id}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {r.raised_at ? new Date(r.raised_at).toLocaleDateString() : "—"}
                    </span>
                  </div>
                </div>

                <div className="flex-shrink-0 min-w-[150px] flex flex-col items-end gap-3">
                  {r.status === "CLOSED" ? (
                    <div className="flex items-center gap-2 text-emerald-400 font-medium">
                      <CheckCircle className="w-5 h-5" /> Completed
                    </div>
                  ) : (
                    <div className="text-right">
                      <span className="text-xs text-text-muted mb-1 block">Requires action</span>
                    </div>
                  )}
                  <Link href={`/modification-requests/${r.modification_request_id}`}>
                    <Button
                      variant={r.status === "CLOSED" ? "secondary" : "primary"}
                      className="min-w-full justify-center gap-2 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                    >
                      <MessageSquare className="w-4 h-4" /> 
                      {r.status === "CLOSED" ? "View History" : "Open Thread"}
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
