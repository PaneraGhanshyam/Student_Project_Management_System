"use client";

import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { UserCheck, Search } from "lucide-react";
import PageHeader from "../../../components/ui/PageHeader";
import DataTable from "../../../components/ui/DataTable";
import Badge from "../../../components/ui/Badge";
import Spinner from "../../../components/ui/Spinner";

function AnimNum({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => { let s = 0; const dur = 600; const step = (t: number) => { if (!s) s = t; const p = Math.min((t - s) / dur, 1); setDisplay(Math.round((1 - Math.pow(1 - p, 3)) * value)); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }, [value]);
  return <span className="tabular-nums">{display}</span>;
}

export default function AttendancePage() {
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => { (async () => { try { const t = localStorage.getItem("token"); const r = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings`, { headers: { Authorization: `Bearer ${t}` } }); setMeetings(r.data || []); } catch {} finally { setLoading(false); } })(); }, []);

  const completed = meetings.filter((m: any) => m.meeting_status === "COMPLETED").length;
  const scheduled = meetings.filter((m: any) => m.meeting_status === "SCHEDULED").length;
  const filtered = meetings.filter((m: any) => !search || m.meeting_purpose?.toLowerCase().includes(search.toLowerCase()));

  const summaryCards = [
    { label: "Total", value: meetings.length, gradient: "from-indigo-500 to-violet-500", shadow: "shadow-indigo-500/20" },
    { label: "Completed", value: completed, gradient: "from-emerald-500 to-teal-500", shadow: "shadow-emerald-500/20" },
    { label: "Upcoming", value: scheduled, gradient: "from-blue-500 to-cyan-500", shadow: "shadow-blue-500/20" },
  ];

  const columns = [
    { key: "project_meeting_id", header: "ID", render: (m: any) => <span className="font-bold text-text-primary font-mono">#{m.project_meeting_id}</span> },
    { key: "meeting_purpose", header: "Purpose", render: (m: any) => <span className="text-text-secondary">{m.meeting_purpose || "-"}</span> },
    { key: "meeting_datetime", header: "Date", render: (m: any) => <span className="text-text-muted">{m.meeting_datetime ? new Date(m.meeting_datetime).toLocaleDateString() : "-"}</span> },
    { key: "project_group_id", header: "Group", render: (m: any) => <span className="text-text-muted font-mono text-xs">#{m.project_group_id}</span> },
    { key: "meeting_status", header: "Status", render: (m: any) => <Badge variant={m.meeting_status === "COMPLETED" ? "success" : "info"} dot>{m.meeting_status}</Badge> },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader title="Attendance Reports" subtitle="Track meeting attendance across project groups" icon={<UserCheck className="w-5 h-5" />} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 stagger-children">
        {summaryCards.map((c) => (
          <div key={c.label} className="card-3d">
            <div className="card-3d-inner glass rounded-xl p-5 glow-border">
              <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold">{c.label}</p>
              <p className="text-3xl font-black mt-1 text-text-primary"><AnimNum value={c.value} /></p>
              <div className={`w-full h-1 rounded-full mt-3 bg-gradient-to-r ${c.gradient} opacity-40`} />
            </div>
          </div>
        ))}
      </div>
      <div className="mb-4 relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input type="text" placeholder="Search by purpose..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 glass border border-border-primary rounded-xl text-sm text-text-primary placeholder-text-muted focus:ring-2 focus:ring-accent/30 focus:border-accent/50 outline-none transition-all" />
      </div>
      <DataTable columns={columns} data={filtered} keyField="project_meeting_id" loading={loading} emptyMessage="No meetings found." footer={`${filtered.length} meetings`} />
    </div>
  );
}
