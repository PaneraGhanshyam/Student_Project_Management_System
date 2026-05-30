"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { FolderKanban, Eye, Search } from "lucide-react";
import Link from "next/link";
import PageHeader from "../../../components/ui/PageHeader";
import DataTable from "../../../components/ui/DataTable";
import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";

export default function AllProjectGroupsPage() {
  const [groups, setGroups] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => { (async () => { try { const t = localStorage.getItem("token"); const r = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups`, { headers: { Authorization: `Bearer ${t}` } }); setGroups(r.data || []); } catch {} finally { setLoading(false); } })(); }, []);

  useEffect(() => {
    let r = groups;
    if (statusFilter !== "ALL") r = r.filter((g: any) => g.project_status === statusFilter);
    if (search) { const q = search.toLowerCase(); r = r.filter((g: any) => g.project_group_name?.toLowerCase().includes(q) || g.project_title?.toLowerCase().includes(q) || String(g.project_group_id).includes(q)); }
    setFiltered(r);
  }, [search, statusFilter, groups]);

  const statusMap: Record<string, "warning" | "success" | "info" | "accent" | "danger"> = { CREATED: "warning", APPROVED: "success", IN_PROGRESS: "info", COMPLETED: "accent", REJECTED: "danger" };

  const columns = [
    { key: "project_group_id", header: "ID", render: (g: any) => <span className="text-text-muted text-xs font-mono">GRP-{g.project_group_id}</span> },
    { key: "project_group_name", header: "Group", render: (g: any) => <span className="font-bold text-text-primary">{g.project_group_name}</span> },
    { key: "project_title", header: "Title", render: (g: any) => <span className="text-text-secondary">{g.project_title}</span> },
    { key: "project_area", header: "Area", render: (g: any) => <span className="text-text-muted text-xs font-mono">{g.project_area}</span> },
    { key: "project_status", header: "Status", render: (g: any) => <Badge variant={statusMap[g.project_status] || "neutral"} dot>{g.project_status}</Badge> },
    { key: "action", header: "", className: "text-right", render: (g: any) => (
      <Link href={`/admin/project-groups/${g.project_group_id}`} className="inline-flex items-center gap-1 text-accent hover:text-accent-hover text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-accent-light transition-all">
        <Eye className="w-3.5 h-3.5" /> View
      </Link>
    )},
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader title="All Project Groups" subtitle="Browse and manage all student project groups" icon={<FolderKanban className="w-5 h-5" />} />
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input type="text" placeholder="Search by name, title or group ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 glass border border-border-primary rounded-xl text-sm text-text-primary placeholder-text-muted focus:ring-2 focus:ring-accent/30 focus:border-accent/50 outline-none transition-all" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {["ALL", "CREATED", "APPROVED", "REJECTED", "IN_PROGRESS", "COMPLETED"].map((s) => (
            <Button key={s} variant={statusFilter === s ? "primary" : "ghost"} size="sm" onClick={() => setStatusFilter(s)}>{s === "ALL" ? "All" : s.replace("_", " ")}</Button>
          ))}
        </div>
      </div>
      <DataTable columns={columns} data={filtered} keyField="project_group_id" loading={loading} emptyMessage="No project groups found." footer={`${filtered.length} of ${groups.length} groups`} />
    </div>
  );
}
