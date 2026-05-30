"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import PageHeader from "../../../../components/ui/PageHeader";
import { Card } from "../../../../components/ui/Card";
import Badge from "../../../../components/ui/Badge";
import Spinner from "../../../../components/ui/Spinner";
import Button from "../../../../components/ui/Button";
import { ChevronLeft, Users, Briefcase, Github, GraduationCap, Crown, ShieldAlert, FileText } from "lucide-react";

export default function ExpertGroupDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [group, setGroup] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [modRequests, setModRequests] = useState<any[]>([]);
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("details");

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };
        const [gRes, mRes, mrRes, eRes] = await Promise.all([
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${id}`, h),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${id}/members`, h),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${id}/modification-requests`, h).catch(() => ({ data: [] })),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${id}/evaluations`, h).catch(() => ({ data: [] })),
        ]);
        setGroup(gRes.data);
        setMembers(mRes.data || []);
        setModRequests(mrRes.data || []);
        setEvaluations(eRes.data || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, [id]);

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;
  if (!group) return <div className="text-center mt-20 text-text-primary">Group not found.</div>;

  const tabs = [
    { key: "details", label: "Project", icon: Briefcase },
    { key: "members", label: "Members", icon: Users },
    { key: "modrequests", label: "Mod Requests", icon: ShieldAlert },
    { key: "evaluations", label: "Evaluations", icon: FileText },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <Button variant="secondary" onClick={() => router.push("/expert/project-groups")} className="pl-3"><ChevronLeft className="w-4 h-4 mr-1" /> Back</Button>
      <PageHeader title={group.project_group_name} subtitle={group.project_title} />

      <div className="flex gap-2 border-b border-border-primary pb-2">
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button key={t.key} onClick={() => setActiveTab(t.key)} className={`flex items-center gap-2 px-4 py-2 rounded-t-lg text-sm font-medium transition-colors ${activeTab === t.key ? "bg-indigo-500/20 text-indigo-400 border-b-2 border-indigo-400" : "text-text-muted hover:text-text-primary"}`}>
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === "details" && (
        <Card className="p-6 space-y-4 text-sm">
          <div><span className="text-text-muted font-semibold block mb-1">Status</span><Badge variant={group.project_status === "COMPLETED" ? "success" : "info"}>{group.project_status}</Badge></div>
          <div><span className="text-text-muted font-semibold block mb-1">Area</span><span className="text-text-primary">{group.project_area}</span></div>
          <div><span className="text-text-muted font-semibold block mb-1">Description</span><div className="bg-bg-input p-4 rounded-md text-text-secondary border border-border-secondary">{group.project_description || "N/A"}</div></div>
          {group.github_repo_url && (
            <div><span className="text-text-muted font-semibold block mb-1">GitHub</span><a href={group.github_repo_url} target="_blank" rel="noreferrer" className="text-indigo-400 hover:text-indigo-300 flex items-center gap-2"><Github className="w-4 h-4" /> {group.github_repo_url}</a></div>
          )}
        </Card>
      )}

      {activeTab === "members" && (
        <Card className="p-6 space-y-3">
          {members.map(m => (
            <div key={m.project_group_member_id} className="flex items-center justify-between p-4 bg-bg-surface border border-border-secondary rounded-lg">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${m.is_group_leader ? 'bg-amber-500/20 border-amber-500/30' : 'bg-indigo-500/20 border-indigo-500/30'}`}>
                  {m.is_group_leader ? <Crown className="w-5 h-5 text-amber-400" /> : <GraduationCap className="w-5 h-5 text-indigo-400" />}
                </div>
                <div><p className="text-text-primary font-medium">{m.student?.student_name || `ID: ${m.student_id}`}</p><p className="text-text-muted text-xs">{m.student?.enrollment_number || ""}</p></div>
              </div>
              <div className="text-right"><p className="text-xs text-text-muted uppercase font-bold">CGPA</p><p className="text-emerald-400 font-bold">{Number(m.student_cgpa || 0).toFixed(2)}</p></div>
            </div>
          ))}
        </Card>
      )}

      {activeTab === "modrequests" && (
        <Card className="p-6 space-y-3">
          <div className="flex justify-end mb-4">
            <Button onClick={() => router.push("/expert/modification-requests")} className="text-sm">Manage All Requests</Button>
          </div>
          {modRequests.length === 0 ? <p className="text-text-muted text-center py-4">No requests.</p> : modRequests.map((r: any, i: number) => (
            <div key={i} className="flex items-center justify-between p-4 bg-bg-surface border border-border-secondary rounded-lg">
              <div><p className="text-text-primary font-medium">{r.request_title}</p><p className="text-text-muted text-xs">{r.request_type}</p></div>
              <Badge variant={r.status === "CLOSED" ? "success" : r.status === "OPEN" || r.status === "REOPENED" ? "danger" : "warning"}>{r.status}</Badge>
            </div>
          ))}
        </Card>
      )}

      {activeTab === "evaluations" && (
        <Card className="p-6 space-y-3">
          <div className="flex justify-end mb-4">
            <Button onClick={() => router.push("/expert/evaluations")} className="text-sm">Open Evaluation Tool</Button>
          </div>
          {evaluations.length === 0 ? <p className="text-text-muted text-center py-4">No evaluations yet.</p> : evaluations.map((e: any, i: number) => (
            <div key={i} className="flex items-center justify-between p-4 bg-bg-surface border border-border-secondary rounded-lg">
              <div>
                <p className="text-text-primary font-medium">Round {e.evaluation_round}</p>
                <p className="text-text-muted text-xs">{new Date(e.evaluation_date).toLocaleDateString()} — {e.evaluation_status}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-emerald-400">{e.total_score || '—'}</p>
                <p className="text-xs text-text-muted">{e.grade || ''}</p>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
