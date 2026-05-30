"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Spinner from "../../../components/ui/Spinner";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import { Users, Github, BookOpen, Clock, Shield, ExternalLink, Crown, Monitor, X, ArrowLeft } from "lucide-react";

interface StudentProfile {
  student_id: number;
  project_groups?: number[];
}

interface ProjectGroup {
  project_group_id: number;
  project_group_name?: string;
  project_title?: string;
  project_area?: string;
  project_description?: string;
  project_status?: string;
  guide_staff_id?: number;
  guide?: {
    staff_name?: string;
    email?: string;
  };
  github_repo_url?: string;
  github_updated_at?: string;
  created?: string;
}

interface GroupMember {
  project_group_member_id: number;
  student_id: number;
  is_group_leader?: boolean;
  student?: {
    student_name?: string;
    email?: string;
  };
}

export default function MyGroupHub() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [allGroups, setAllGroups] = useState<ProjectGroup[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [group, setGroup] = useState<ProjectGroup | null>(null);
  const [groupMembers, setGroupMembers] = useState<GroupMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditingGithub, setIsEditingGithub] = useState(false);
  const [editGithubLink, setEditGithubLink] = useState("");
  const [savingGithub, setSavingGithub] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filteredGroups = allGroups.filter(g => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || g.project_group_name?.toLowerCase().includes(q) || g.project_title?.toLowerCase().includes(q) || String(g.project_group_id).includes(q);
    const matchesStatus = !statusFilter || g.project_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSaveGithub = async () => {
    if (!group) return;
    setSavingGithub(true);
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/project-groups/${group.project_group_id}/github`,
        { githubUrl: editGithubLink },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setGroup({ ...group, github_repo_url: editGithubLink, github_updated_at: new Date().toISOString() });
      setIsEditingGithub(false);
    } catch {
      alert("Failed to update GitHub URL.");
    } finally {
      setSavingGithub(false);
    }
  };

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };

      const pRes = await axios.get<StudentProfile>(`${process.env.NEXT_PUBLIC_API_URL}/students/profile`, h);
      setProfile(pRes.data);

      if (pRes.data.project_groups && pRes.data.project_groups.length > 0) {
        // Fetch all group summaries
        const groupPromises = pRes.data.project_groups.map((id: number) =>
          axios.get<ProjectGroup>(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${id}`, h).then(res => res.data).catch(() => null)
        );
        const fetchedGroups = await Promise.all(groupPromises);
        setAllGroups(fetchedGroups.filter((g): g is ProjectGroup => g !== null));
      } else {
        setAllGroups([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadGroupDetails = async (groupId: number) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      
      const gRes = await axios.get<ProjectGroup>(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${groupId}`, h);
      setGroup(gRes.data);

      const memRes = await axios.get<GroupMember[]>(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${groupId}/members`, h);
      setGroupMembers(memRes.data || []);
      
      setSelectedGroupId(groupId);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const isLeader = groupMembers.find(m => m.student_id === profile?.student_id)?.is_group_leader;



  if (loading) {
    return (
      <div className="flex justify-center mt-20">
        <Spinner className="text-indigo-400" />
      </div>
    );
  }

  if (!selectedGroupId) {
    if (allGroups.length === 0) {
      return (
        <Card className="p-10 text-center flex flex-col items-center max-w-md mx-auto mt-10">
          <Shield className="w-12 h-12 text-red-400 mb-4" />
          <h3 className="text-xl text-text-primary font-bold">No Groups Found</h3>
          <p className="text-text-muted mt-2">Register a project group to get started.</p>
        </Card>
      );
    }

    return (
      <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
        <PageHeader title="My Project Groups" subtitle="Select a project group to view details" />
        
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <input type="text" placeholder="Search by name, title or group ID..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 glass border border-border-primary rounded-xl text-sm text-text-primary placeholder-text-muted focus:ring-2 focus:ring-accent/30 focus:border-accent/50 outline-none transition-all" />
            <Monitor className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-bg-input border border-border-input text-text-primary rounded-lg text-sm py-2.5 px-3 w-full md:w-48 outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent">
            <option value="">All Statuses</option>
            <option value="CREATED">Waiting for Approval</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredGroups.map(g => (
            <Card key={g.project_group_id} className="p-6 border-t-4 border-t-indigo-500 hover:bg-bg-hover transition-colors cursor-pointer" onClick={() => loadGroupDetails(g.project_group_id)}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-text-primary">{g.project_group_name}</h3>
                  <span className="text-xs text-text-muted font-semibold">GRP-{g.project_group_id}</span>
                </div>
                <Badge variant={g.project_status === "APPROVED" ? "success" : g.project_status === "REJECTED" ? "danger" : "warning"} className="px-3 py-1 text-xs">
                  {g.project_status === "CREATED" ? "WAITING FOR APPROVAL" : g.project_status}
                </Badge>
              </div>
              <p className="text-sm text-accent font-medium mb-2">{g.project_title}</p>
              <p className="text-sm text-text-muted mb-6 line-clamp-2">{g.project_description || "No description provided."}</p>
              <Button onClick={(e) => { e.stopPropagation(); loadGroupDetails(g.project_group_id); }} className="w-full justify-center">View Details</Button>
            </Card>
          ))}
          {filteredGroups.length === 0 && (
            <Card className="col-span-full p-10 text-center">
              <p className="text-text-muted">No groups match your search or filter.</p>
            </Card>
          )}
        </div>
      </div>
    );
  }

  // Students can now always see their group details, even when pending
  if (!group) {
    return (
      <Card className="p-10 text-center flex flex-col items-center max-w-md mx-auto mt-10">
        <Shield className="w-12 h-12 text-red-400 mb-4" />
        <h3 className="text-xl text-text-primary font-bold">Group Not Found</h3>
        <p className="text-text-muted mt-2">The selected group could not be loaded.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" className="p-2 shrink-0 hover:bg-bg-hover rounded-full" onClick={() => setSelectedGroupId(null)}>
            <ArrowLeft className="w-5 h-5 text-text-muted" />
          </Button>
          <PageHeader title={group.project_group_name} subtitle={`GRP-${group.project_group_id} • Workspace Hub & Resource Index`} className="!mb-0" />
        </div>
        <Badge
          variant={group.project_status === "APPROVED" ? "success" : group.project_status === "REJECTED" ? "danger" : "warning"}
          className="px-4 py-2 text-sm max-w-fit shadow-md border border-border"
        >
          Status: {group.project_status === "CREATED" ? "WAITING FOR APPROVAL" : group.project_status === "APPROVED" ? "APPROVED" : group.project_status === "REJECTED" ? "REJECTED" : group.project_status || "PENDING"}
        </Badge>
      </div>

      {group.project_status === "REJECTED" && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
            <X className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h4 className="text-red-500 font-bold mb-1">Proposal Rejected</h4>
            <p className="text-red-400 text-sm">
              Your project proposal was rejected by {group.guide ? <strong className="text-red-300">{group.guide.staff_name} ({group.guide.email})</strong> : "a faculty member"}. 
              Please contact them for feedback.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 border-t-2 border-t-indigo-500">
            <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-400" /> Project Concept
            </h3>
            
            <div className="mb-5 space-y-1">
              <h4 className="text-xl font-bold text-text-primary">{group.project_title}</h4>
              <p className="text-sm text-accent font-medium">{group.project_area}</p>
            </div>

            <p className="text-text-secondary leading-relaxed p-4 rounded-xl bg-bg-surface border border-border whitespace-pre-wrap">
              {group.project_description || "No abstract provided."}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <div className="p-4 rounded-xl bg-bg-surface border border-border flex flex-col">
                <span className="text-xs text-text-muted uppercase tracking-wider mb-1">Guide</span>
                <span className="text-text-primary font-medium text-sm">
                  {group.guide ? group.guide.staff_name : group.guide_staff_id ? "Assigned (ID: " + group.guide_staff_id + ")" : "Pending"}
                </span>
                {group.guide?.email && <span className="text-xs text-text-muted mt-0.5">{group.guide.email}</span>}
              </div>

              <div className="p-4 rounded-xl bg-bg-surface border border-border flex flex-col">
                <span className="text-xs text-text-muted uppercase tracking-wider mb-1">Created</span>
                <span className="text-text-primary font-medium text-sm flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  {group.created ? new Date(group.created).toLocaleDateString() : "—"}
                </span>
              </div>
            </div>
          </Card>

          {/* GitHub */}
          <Card className="p-6 border-t-2 border-t-emerald-500">
            <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
              <Github className="w-5 h-5 text-emerald-400" /> Repository
            </h3>
            
            {isEditingGithub ? (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                <Input
                  label="GitHub Repository URL"
                  value={editGithubLink}
                  onChange={(e) => setEditGithubLink(e.target.value)}
                  placeholder="https://github.com/username/repo"
                />
                <div className="flex items-center gap-2">
                  <Button onClick={handleSaveGithub} disabled={savingGithub || !editGithubLink} className="bg-emerald-600 hover:bg-emerald-500">
                    {savingGithub ? "Saving..." : "Save URL"}
                  </Button>
                  <Button variant="ghost" onClick={() => setIsEditingGithub(false)} disabled={savingGithub}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : group.github_repo_url ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-emerald-200 dark:border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/5">
                <div className="min-w-0">
                  <code className="text-emerald-700 dark:text-emerald-300 truncate block text-sm">{group.github_repo_url}</code>
                  {group.github_updated_at && (
                    <span className="text-xs text-emerald-500/80 mt-1 block">Last sync: {new Date(group.github_updated_at).toLocaleDateString()}</span>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <a href={group.github_repo_url} target="_blank" rel="noreferrer">
                    <Button variant="secondary" size="sm" className="gap-2 shrink-0">
                      Open <ExternalLink className="w-3.5 h-3.5" />
                    </Button>
                  </a>
                  {isLeader && group.project_status === "APPROVED" && (
                    <Button variant="ghost" size="sm" className="text-emerald-400 hover:bg-emerald-500/10" onClick={() => {
                      setEditGithubLink(group.github_repo_url || "");
                      setIsEditingGithub(true);
                    }}>
                      Edit
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-border bg-bg-surface flex justify-between items-center gap-4">
                <p className="text-text-muted text-sm">No repository linked yet.</p>
                {isLeader && group.project_status === "APPROVED" && (
                  <Button variant="secondary" size="sm" className="shrink-0 text-emerald-400 border-emerald-200 dark:border-emerald-500/20 hover:bg-emerald-500/10" onClick={() => {
                    setEditGithubLink("");
                    setIsEditingGithub(true);
                  }}>
                    Configure <Github className="w-4 h-4 ml-1.5" />
                  </Button>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Members */}
        <div className="lg:col-span-1">
          <Card className="p-6 border-t-4 border-t-purple-500 flex flex-col h-full">
            <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" /> Team ({groupMembers.length}/4)
            </h3>

            <div className="space-y-3 flex-1">
              {groupMembers.map((m) => (
                <div key={m.project_group_member_id} className="relative group/member flex items-start gap-3 p-3 rounded-xl bg-bg-surface border border-border hover:border-purple-300 dark:hover:border-purple-500/30 transition-all">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm uppercase shrink-0 ${m.is_group_leader ? "bg-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)]" : "bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400"}`}>
                    {m.student?.student_name ? m.student.student_name.charAt(0) : "S"}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-text-primary text-sm font-medium truncate">
                        {m.student?.student_name}
                      </h4>
                      {m.is_group_leader && <Crown className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />}
                    </div>
                    <div className="mt-1">
                      <span className="text-xs text-text-muted">{m.student?.email || "No Email"}</span>
                    </div>
                  </div>
                </div>
              ))}
              
              {groupMembers.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-text-muted text-sm border border-dashed border-border-primary rounded-xl p-4">No members yet.</p>
                </div>
              )}
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
}
