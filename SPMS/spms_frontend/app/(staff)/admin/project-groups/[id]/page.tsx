"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { FolderOpen, ArrowLeft, Link2, History, Github } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Badge from "../../../../components/ui/Badge";
import Spinner from "../../../../components/ui/Spinner";

export default function ProjectGroupDetailAdmin() {
  const { id } = useParams() as { id: string };
  const [group, setGroup] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [members, setMembers] = useState<any[]>([]);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [evaluations, setEvaluations] = useState<any[]>([]);

  useEffect(() => { 
    (async () => { 
      try { 
        const t = localStorage.getItem("token"); 
        const h = { headers: { Authorization: `Bearer ${t}` } };
        
        const r = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${id}`, h); 
        setGroup(r.data); 

        const [mRes, meetRes, evalRes] = await Promise.all([
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${id}/members`, h),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings?groupId=${id}`, h),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${id}/evaluations`, h)
        ]);
        setMembers(mRes.data || []);
        setMeetings(meetRes.data || []);
        setEvaluations(evalRes.data || []);
      } catch(err) {
        console.error(err);
      } finally { 
        setLoading(false); 
      } 
    })(); 
  }, [id]);

  if (loading) return <div className="flex-1 flex items-center justify-center min-h-[60vh]"><Spinner /></div>;
  if (!group) return <div className="flex-1 flex items-center justify-center"><p className="text-danger font-bold">Project group not found.</p></div>;

  const statusMap: Record<string, "warning" | "success" | "info" | "accent" | "danger"> = { CREATED: "warning", APPROVED: "success", IN_PROGRESS: "info", COMPLETED: "accent", REJECTED: "danger" };

  return (
    <div className="animate-fade-in">
      <Link href="/admin/project-groups" className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-accent mb-5 transition-all font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to all groups
      </Link>
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 rounded-2xl shadow-lg shadow-indigo-500/20 animate-float" style={{ background: "var(--accent-gradient)" }}>
          <FolderOpen className="w-6 h-6 text-text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-text-primary tracking-tight">{group.project_group_name}</h1>
          <p className="text-sm text-text-muted">{group.project_title}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 stagger-children">
        <div className="lg:col-span-2 card-3d">
          <div className="card-3d-inner glass rounded-xl p-6 glow-border">
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-border-secondary">
              <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-indigo-500 to-violet-500" />
              <h3 className="text-base font-bold text-text-primary">Project Overview</h3>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
              <div><dt className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Area</dt><dd className="mt-0.5 text-sm font-semibold text-text-primary">{group.project_area}</dd></div>
              <div><dt className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Status</dt><dd className="mt-0.5"><Badge variant={statusMap[group.project_status] || "neutral"} dot>{group.project_status}</Badge></dd></div>
              <div><dt className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Group ID</dt><dd className="mt-0.5 text-sm font-semibold text-text-primary font-mono">GRP-{group.project_group_id}</dd></div>
              <div><dt className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Type</dt><dd className="mt-0.5 text-sm text-text-secondary">{group.project_type_name || `Type #${group.project_type_id}`}</dd></div>
              <div><dt className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Created</dt><dd className="mt-0.5 text-sm text-text-secondary">{group.created ? new Date(group.created).toLocaleDateString() : "-"}</dd></div>
              <div className="sm:col-span-2"><dt className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Description</dt><dd className="mt-0.5 text-sm text-text-secondary whitespace-pre-wrap">{group.project_description || "No description."}</dd></div>
            </dl>
          </div>
        </div>
        <div className="space-y-6">
          <div className="card-3d">
            <div className="card-3d-inner glass rounded-xl p-5 glow-border">
              <div className="flex items-center gap-2 mb-3"><div className="p-1.5 rounded-lg bg-accent-light"><Link2 className="w-3.5 h-3.5 text-accent" /></div><h4 className="text-sm font-bold text-text-primary">Repository</h4></div>
              {group.github_repo_url ? (
                <a href={group.github_repo_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-3 py-2 bg-bg-surface border border-border-secondary rounded-lg hover:border-accent hover:bg-accent-light text-text-primary transition-all group w-full overflow-hidden">
                  <Github className="w-4 h-4 shrink-0 text-text-muted group-hover:text-accent" />
                  <span className="text-sm font-medium truncate">{group.github_repo_url.replace("https://github.com/", "")}</span>
                </a>
              ) : <p className="text-sm text-text-muted italic">Not submitted</p>}
            </div>
          </div>
          <div className="card-3d">
            <div className="card-3d-inner glass rounded-xl p-5 glow-border">
              <div className="flex items-center gap-2 mb-3"><div className="p-1.5 rounded-lg bg-accent-light"><History className="w-3.5 h-3.5 text-accent" /></div><h4 className="text-sm font-bold text-text-primary">Assigned Guide</h4></div>
              <div className="space-y-2.5 text-sm">
                <div className="flex flex-col gap-1">
                  {group.guide ? (
                    <div className="flex items-center gap-3 mt-1">
                       <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-xs shrink-0">{group.guide.staff_name.charAt(0)}</div>
                       <div className="truncate">
                         <p className="font-bold text-text-primary text-sm leading-none truncate">{group.guide.staff_name}</p>
                         <p className="text-[11px] text-text-muted mt-1 truncate">{group.guide.email}</p>
                       </div>
                    </div>
                  ) : (
                    <span className="font-bold text-text-secondary">— Not Assigned —</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6 stagger-children">
        <div className="lg:col-span-1 card-3d">
          <div className="card-3d-inner glass rounded-xl p-6 glow-border h-full">
            <h3 className="text-base font-bold text-text-primary mb-4 border-b border-border-secondary pb-3">Group Members</h3>
            <div className="space-y-3">
              {members.map(m => (
                <div key={m.student_id} className="p-3 rounded-lg bg-bg-surface border border-border-secondary">
                  <p className="text-sm font-bold text-text-primary flex items-center gap-2">
                    {m.student?.student_name || "Unknown"}
                    {m.is_group_leader && <Badge variant="warning" className="text-[10px] py-0 px-1">Leader</Badge>}
                  </p>
                  <p className="text-xs text-text-muted">{m.student?.email}</p>
                </div>
              ))}
              {members.length === 0 && <p className="text-sm text-text-muted">No members found.</p>}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 card-3d">
          <div className="card-3d-inner glass rounded-xl p-6 glow-border h-full">
            <h3 className="text-base font-bold text-text-primary mb-4 border-b border-border-secondary pb-3">Meetings History</h3>
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
              {meetings.map(m => (
                <div key={m.project_meeting_id} className="p-3 rounded-lg bg-bg-surface border border-border-secondary">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-sm font-bold text-text-primary">{m.meeting_purpose}</p>
                    <Badge variant={m.meeting_status === "COMPLETED" ? "success" : "warning"} className="text-[10px] py-0 px-1">{m.meeting_status}</Badge>
                  </div>
                  <p className="text-xs text-text-muted">{new Date(m.meeting_datetime).toLocaleString()}</p>
                </div>
              ))}
              {meetings.length === 0 && <p className="text-sm text-text-muted">No meetings recorded.</p>}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 card-3d">
          <div className="card-3d-inner glass rounded-xl p-6 glow-border h-full">
            <h3 className="text-base font-bold text-text-primary mb-4 border-b border-border-secondary pb-3">Evaluations</h3>
            <div className="space-y-3">
              {evaluations.map(e => (
                <div key={e.project_evaluation_id} className="p-3 rounded-lg bg-bg-surface border border-border-secondary">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-sm font-bold text-text-primary">{e.evaluation_title}</p>
                    <span className="text-sm font-bold text-emerald-500">{e.total_score}/100</span>
                  </div>
                  <p className="text-xs text-text-muted italic">"{e.feedback}"</p>
                </div>
              ))}
              {evaluations.length === 0 && <p className="text-sm text-text-muted">No evaluations submitted yet.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
