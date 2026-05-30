"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Spinner from "../../../components/ui/Spinner";
import Button from "../../../components/ui/Button";
import { Calendar, Plus, MapPin, Clock, Users, ChevronRight } from "lucide-react";

interface Meeting {
  project_meeting_id: number;
  project_group_id: number;
  meeting_datetime: string;
  meeting_purpose: string;
  meeting_location?: string;
  meeting_status?: string;
}

interface ProjectGroup {
  project_group_id: number;
  project_group_name: string;
  project_status?: string;
}

interface StaffProfile {
  staff_id: number;
}

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    return typeof message === "string" ? message : error.message;
  }
  return error instanceof Error ? error.message : "Unknown error";
};

export default function GuideMeetings() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [groups, setGroups] = useState<ProjectGroup[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newMeeting, setNewMeeting] = useState({
    groupId: "",
    meetingDateTime: "",
    location: "",
    purpose: "",
  });
  const [saving, setSaving] = useState(false);
  const [myGuideId, setMyGuideId] = useState<number | null>(null);

  const fetchMeetings = async (guideId: number) => {
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      
      const mRes = await axios.get<Meeting[]>(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings?guideId=${guideId}`, h);
      setMeetings(mRes.data || []);

      const gRes = await axios.get<ProjectGroup[]>(`${process.env.NEXT_PUBLIC_API_URL}/project-groups?guideId=${guideId}`, h);
      setGroups((gRes.data || []).filter((g) => g.project_status !== "COMPLETED" && g.project_status !== "REJECTED"));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };
        const pRes = await axios.get<StaffProfile>(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, h);
        setMyGuideId(pRes.data.staff_id);
        await fetchMeetings(pRes.data.staff_id);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings`, {
        ...newMeeting,
        groupId: Number(newMeeting.groupId),
        guideId: myGuideId
      }, h);
      
      setShowModal(false);
      setNewMeeting({ groupId: "", meetingDateTime: "", location: "", purpose: "" });
      if (myGuideId) await fetchMeetings(myGuideId);
    } catch (err) {
      alert("Failed to schedule meeting: " + getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500 relative">
      <div className="flex justify-between items-center mb-6">
        <PageHeader 
          title="Meetings" 
          subtitle="Schedule and manage meetings with your project groups." 
        />
        <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Schedule Meeting
        </Button>
      </div>

      {meetings.length === 0 ? (
        <Card className="p-10 text-center flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-indigo-50 flex items-center justify-center mb-6">
            <Calendar className="w-10 h-10 text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">No Meetings Scheduled</h2>
          <p className="text-text-muted mb-6">Schedule your first meeting to guide your students.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {meetings.map((m) => (
            <Card key={m.project_meeting_id} className="p-6 border-t-4 border-t-indigo-500 hover:bg-bg-hover transition-colors cursor-pointer group" onClick={() => router.push(`/guide/meetings/${m.project_meeting_id}`)}>
              <div className="flex justify-between items-start mb-4">
                <Badge variant={m.meeting_status === "COMPLETED" ? "success" : m.meeting_status === "CANCELLED" ? "danger" : m.meeting_status === "RESCHEDULED" ? "info" : "warning"}>
                  {m.meeting_status}
                </Badge>
                <div className="w-8 h-8 rounded-full bg-bg-surface flex items-center justify-center border border-border-primary text-text-muted group-hover:bg-accent-light group-hover:text-accent transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </div>
              </div>

              <h3 className="text-lg font-bold text-text-primary mb-2 truncate">{m.meeting_purpose}</h3>
              
              <div className="space-y-2 mt-4 text-sm text-text-secondary">
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-text-muted" /> {new Date(m.meeting_datetime).toLocaleString()}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-text-muted" /> {m.meeting_location || "Not specified"}
                </p>
                <p className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-text-muted" /> Group ID: {m.project_group_id}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl p-6 animate-scale-in border border-border-glow shadow-2xl" style={{ background: 'var(--bg-primary)', backdropFilter: 'none' }}>
            <h3 className="text-xl font-bold text-text-primary mb-4">Schedule Meeting</h3>
            <form onSubmit={handleSchedule} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-1">Project Group</label>
                <select required value={newMeeting.groupId} onChange={e => setNewMeeting({...newMeeting, groupId: e.target.value})} className="w-full bg-bg-input border border-border-input rounded-lg p-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent">
                  <option value="">-- Select Group --</option>
                  {groups.map(g => (
                    <option key={g.project_group_id} value={g.project_group_id}>{g.project_group_name} (ID: {g.project_group_id})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-1">Date & Time</label>
                <input type="datetime-local" required value={newMeeting.meetingDateTime} onChange={e => setNewMeeting({...newMeeting, meetingDateTime: e.target.value})} className="w-full bg-bg-input border border-border-input rounded-lg p-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent" />
              </div>
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-1">Location / Link</label>
                <input type="text" required value={newMeeting.location} onChange={e => setNewMeeting({...newMeeting, location: e.target.value})} placeholder="Room 101 or Zoom Link" className="w-full bg-bg-input border border-border-input rounded-lg p-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent" />
              </div>
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-1">Purpose</label>
                <input type="text" required value={newMeeting.purpose} onChange={e => setNewMeeting({...newMeeting, purpose: e.target.value})} placeholder="Sprint Review, Architecture discussion..." className="w-full bg-bg-input border border-border-input rounded-lg p-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent" />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-border-primary">
                <Button variant="ghost" type="button" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Schedule"}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
