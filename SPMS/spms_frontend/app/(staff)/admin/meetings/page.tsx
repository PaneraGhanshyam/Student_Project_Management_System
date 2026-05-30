"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Spinner from "../../../components/ui/Spinner";
import { Calendar, AlertTriangle, Clock } from "lucide-react";

export default function AdminMeetings() {
  const [loading, setLoading] = useState(true);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [noMeetingGroups, setNoMeetingGroups] = useState<any[]>([]);
  const [longGapGroups, setLongGapGroups] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };
        const gRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups`, h);
        const allGroups = gRes.data || [];
        setGroups(allGroups);
        const mRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings`, h);
        const allMeetings = mRes.data || [];
        setMeetings(allMeetings.sort((a: any, b: any) => new Date(b.meeting_datetime || b.scheduled_at).getTime() - new Date(a.meeting_datetime || a.scheduled_at).getTime()));

        const withMeetings = new Set(allMeetings.map((m: any) => m.project_group_id));
        setNoMeetingGroups(allGroups.filter((g: any) => !withMeetings.has(g.project_group_id) && g.project_status !== "CREATED" && g.project_status !== "PENDING"));

        const now = Date.now(), fourteenDays = 14 * 86400000;
        const gaps: any[] = [];
        allGroups.forEach((g: any) => {
          const gm = allMeetings.filter((m: any) => m.project_group_id === g.project_group_id);
          if (gm.length > 0) {
            const latest = Math.max(...gm.map((m: any) => new Date(m.meeting_datetime || m.scheduled_at).getTime()));
            if (now - latest > fourteenDays) gaps.push({ ...g, lastMeeting: new Date(latest) });
          }
        });
        setLongGapGroups(gaps);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader title="Meeting Monitoring" subtitle="System-wide meeting discipline overview (read-only)." />

      {noMeetingGroups.length > 0 && (
        <Card className="p-6 border-t-4 border-t-rose-500">
          <h3 className="text-lg font-bold text-rose-400 mb-4 flex items-center gap-2"><AlertTriangle className="w-5 h-5" /> No-Meeting Projects ({noMeetingGroups.length})</h3>
          <div className="space-y-2">{noMeetingGroups.map((g: any) => <div key={g.project_group_id} className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-text-primary text-sm font-medium">{g.project_group_name} — {g.project_title}</div>)}</div>
        </Card>
      )}

      {longGapGroups.length > 0 && (
        <Card className="p-6 border-t-4 border-t-amber-500">
          <h3 className="text-lg font-bold text-amber-400 mb-4 flex items-center gap-2"><Clock className="w-5 h-5" /> Gap &gt;14 Days ({longGapGroups.length})</h3>
          <div className="space-y-2">{longGapGroups.map((g: any) => <div key={g.project_group_id} className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-text-primary text-sm flex justify-between"><span>{g.project_group_name}</span><span className="text-amber-400 text-xs">Last: {g.lastMeeting.toLocaleDateString()}</span></div>)}</div>
        </Card>
      )}

      <Card className="p-6">
        <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2"><Calendar className="w-5 h-5 text-indigo-400" /> All Meetings ({meetings.length})</h3>
        <div className="space-y-3">
          {meetings.slice(0, 50).map((m: any, i: number) => {
            const grp = groups.find((g: any) => g.project_group_id === m.project_group_id);
            return (
              <div key={i} className="flex items-center justify-between p-4 bg-bg-surface border border-border-secondary rounded-lg">
                <div><p className="text-text-primary font-medium">{m.meeting_purpose || "Meeting"}</p><p className="text-text-muted text-xs">{grp?.project_group_name || `GRP-${m.project_group_id}`} · {new Date(m.meeting_datetime || m.scheduled_at).toLocaleString()}</p></div>
                <Badge variant={m.meeting_status === "COMPLETED" ? "success" : m.meeting_status === "CANCELLED" ? "danger" : "warning"}>{m.meeting_status || "SCHEDULED"}</Badge>
              </div>
            );
          })}
          {meetings.length === 0 && <p className="text-text-muted text-center py-4">No meetings in system.</p>}
        </div>
      </Card>
    </div>
  );
}
