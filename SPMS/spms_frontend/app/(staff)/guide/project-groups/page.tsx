"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Spinner from "../../../components/ui/Spinner";
import Button from "../../../components/ui/Button";
import { Users, Github, Calendar, Activity, ExternalLink, ChevronRight, Search } from "lucide-react";
import Select from "../../../components/ui/Select";

export default function GuideAssignedGroups() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };
        
        const pRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, h);
        const myStaffId = pRes.data.staff_id;

        const gRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups?guideId=${myStaffId}`, h);
        setGroups(gRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = groups.filter(g => {
    const q = search.toLowerCase();
    const matchesSearch = !q || g.project_group_name?.toLowerCase().includes(q) || g.project_title?.toLowerCase().includes(q) || String(g.project_group_id).includes(q);
    const matchesStatus = !statusFilter || g.project_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader 
        title="My Assigned Groups" 
        subtitle="Manage and monitor the student project groups under your guidance." 
      />

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input type="text" placeholder="Search by name, title or group ID..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 glass border border-border-primary rounded-xl text-sm text-text-primary placeholder-text-muted focus:ring-2 focus:ring-accent/30 focus:border-accent/50 outline-none transition-all" />
        </div>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full md:w-48"
          options={[
            { value: "", label: "All Statuses" },
            { value: "CREATED", label: "Created" },
            { value: "APPROVED", label: "Approved" },
            { value: "REJECTED", label: "Rejected" },
            { value: "IN_PROGRESS", label: "In Progress" },
            { value: "COMPLETED", label: "Completed" },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 text-center flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-indigo-500/10 flex items-center justify-center mb-6">
            <Users className="w-10 h-10 text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">{groups.length === 0 ? "No Active Cohorts" : "No Matching Groups"}</h2>
          <p className="text-text-muted mb-6">{groups.length === 0 ? "You have not claimed any project proposals yet." : "Try adjusting your search or filter."}</p>
          {groups.length === 0 && (
            <Button onClick={() => router.push("/guide/pending-projects")}>
              Browse Pending Projects
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((group) => (
            <Card key={group.project_group_id} className="p-6 border-t-4 border-t-indigo-500 flex flex-col h-full hover:bg-bg-surface/50 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <Badge variant={group.project_status === "COMPLETED" ? "success" : group.project_status === "REJECTED" ? "danger" : group.project_status === "APPROVED" ? "info" : "warning"}>
                  {group.project_status}
                </Badge>
                <div className="text-xs font-semibold text-text-muted px-2 py-1 rounded bg-bg-surface border border-border-primary">
                  GRP-{group.project_group_id}
                </div>
              </div>

              <h3 className="text-2xl font-bold text-text-primary mb-2">{group.project_group_name}</h3>
              <p className="text-text-secondary text-sm mb-6 line-clamp-2">
                {group.project_title}
              </p>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mb-6 relative z-10">
                <div className="bg-bg-surface border border-border-primary rounded-lg p-3 flex flex-col justify-center text-center">
                  <span className="text-emerald-500 font-bold text-xl mb-1">{Number(group.average_cpi || 0).toFixed(2)}</span>
                  <span className="text-[11px] uppercase tracking-wider text-text-muted font-semibold">Avg. CGPA</span>
                </div>
                {group.github_repo_url ? (
                  <a href={group.github_repo_url} target="_blank" rel="noreferrer" className="bg-bg-surface border border-border-primary rounded-lg p-3 flex flex-col justify-center items-center text-center hover:bg-black/5 transition-colors group/link cursor-pointer">
                    <Github className="w-6 h-6 text-text-primary mb-1 group-hover/link:text-indigo-600 transition-colors" />
                    <span className="text-[11px] uppercase tracking-wider text-text-muted font-semibold flex items-center gap-1">Repository <ExternalLink className="w-3 h-3" /></span>
                  </a>
                ) : (
                  <div className="bg-bg-surface border border-border-primary rounded-lg p-3 flex flex-col justify-center items-center text-center opacity-50">
                    <Github className="w-6 h-6 text-text-muted mb-1" />
                    <span className="text-[11px] uppercase tracking-wider text-text-muted font-semibold">No Repo</span>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="mt-auto border-t border-border-primary pt-4 flex gap-3">
                <Button 
                  onClick={() => router.push(`/guide/project-groups/${group.project_group_id}`)}
                  className="w-full flex justify-center items-center gap-2 group/btn"
                >
                  Manage Group <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
