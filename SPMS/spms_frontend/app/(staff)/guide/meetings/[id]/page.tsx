"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import PageHeader from "../../../../components/ui/PageHeader";
import { Card } from "../../../../components/ui/Card";
import Badge from "../../../../components/ui/Badge";
import Spinner from "../../../../components/ui/Spinner";
import Button from "../../../../components/ui/Button";
import { Calendar, Users, CheckSquare, Save, ChevronLeft, PenTool, XCircle } from "lucide-react";

type MeetingStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED" | "RESCHEDULED";

interface Meeting {
  project_meeting_id: number;
  project_group_id: number;
  meeting_datetime: string;
  meeting_location?: string;
  meeting_purpose: string;
  meeting_status: MeetingStatus;
}

interface GroupMember {
  student_id: number;
  student?: {
    student_name?: string;
    email?: string;
  };
}

interface AttendanceRecord {
  student_id: number;
  is_present: boolean;
}

interface EvaluationRecord {
  evaluation_id: number;
  student_id: number;
  project_meeting_id: number;
  idea_score?: number | string | null;
  implementation_score?: number | string | null;
  code_quality_score?: number | string | null;
  documentation_score?: number | string | null;
  presentation_score?: number | string | null;
  evaluation_remarks?: string | null;
}

interface EvaluationForm {
  ideaScore: number | string;
  implementationScore: number | string;
  codeQualityScore: number | string;
  documentationScore: number | string;
  presentationScore: number | string;
  remarks: string;
}

const emptyEvaluation = (): EvaluationForm => ({
  ideaScore: "",
  implementationScore: "",
  codeQualityScore: "",
  documentationScore: "",
  presentationScore: "",
  remarks: "",
});

const scoreOrNull = (value: number | string) => value === "" ? null : Number(value);

export default function GuideMeetingDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [attendance, setAttendance] = useState<Record<number, boolean>>({});
  
  // Individual evaluation state
  const [evaluations, setEvaluations] = useState<Record<number, EvaluationForm>>({});
  
  const [savingAtt, setSavingAtt] = useState(false);
  const [savingEval, setSavingEval] = useState(false);
  const [canceling, setCanceling] = useState(false);

  // Editable fields
  const [editDate, setEditDate] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [savingDetails, setSavingDetails] = useState(false);

  const fetchMeetingData = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      
      const mRes = await axios.get<Meeting>(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings/${id}`, h);
      const meet = mRes.data;
      setMeeting(meet);
      
      const dt = new Date(meet.meeting_datetime);
      const offset = dt.getTimezoneOffset() * 60000;
      const localISOTime = (new Date(dt.getTime() - offset)).toISOString().slice(0,16);
      setEditDate(localISOTime);
      setEditLocation(meet.meeting_location || "");

      const gRes = await axios.get<GroupMember[]>(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${meet.project_group_id}/members`, h);
      setMembers(gRes.data || []);

      const aRes = await axios.get<AttendanceRecord[]>(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings/${id}/attendance`, h);
      const attMap: Record<number, boolean> = {};
      if (aRes.data && aRes.data.length > 0) {
        aRes.data.forEach((a) => attMap[a.student_id] = a.is_present);
      } else {
        (gRes.data || []).forEach((m) => attMap[m.student_id] = true);
      }
      setAttendance(attMap);

      // Fetch existing evaluations for this group
      try {
        const evalsRes = await axios.get<EvaluationRecord[]>(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${meet.project_group_id}/evaluations`, h);
        const allEvals = evalsRes.data || [];
        const evalsMap: Record<number, EvaluationForm> = {};
        
        (gRes.data || []).forEach((m) => {
          const studentEvals = allEvals
            .filter((e) => e.student_id === m.student_id)
            .sort((a, b) => {
              if (a.project_meeting_id === Number(id) && b.project_meeting_id !== Number(id)) return -1;
              if (b.project_meeting_id === Number(id) && a.project_meeting_id !== Number(id)) return 1;
              return (b.evaluation_id || 0) - (a.evaluation_id || 0);
            });
          const source = studentEvals[0];
          evalsMap[m.student_id] = source ? {
            ideaScore: source.idea_score ?? "",
            implementationScore: source.implementation_score ?? "",
            codeQualityScore: source.code_quality_score ?? "",
            documentationScore: source.documentation_score ?? "",
            presentationScore: source.presentation_score ?? "",
            remarks: source.evaluation_remarks ?? ""
          } : emptyEvaluation();
        });
        setEvaluations(evalsMap);
      } catch {}

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchMeetingData();
  }, [fetchMeetingData]);

  const handleSaveDetails = async () => {
    if (!meeting) return;
    setSavingDetails(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings/${id}`, {
        meetingDateTime: editDate,
        location: editLocation,
        purpose: meeting.meeting_purpose
      }, { headers: { Authorization: `Bearer ${token}` } });
      setMeeting(res.data);
      alert("Meeting details updated!");
    } catch {
      alert("Failed to update details.");
    } finally {
      setSavingDetails(false);
    }
  };

  const handleSaveAttendance = async () => {
    setSavingAtt(true);
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      
      const payload = Object.entries(attendance).map(([studentId, isPresent]) => ({
        student_id: Number(studentId),
        is_present: isPresent,
        attendance_remarks: ""
      }));

      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings/${id}/attendance`, payload, h);
      
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings/${id}/status`, {
        status: "COMPLETED"
      }, h);

      setMeeting(prev => prev ? { ...prev, meeting_status: "COMPLETED" } : prev);
      alert("Attendance saved and meeting marked completed!");
    } catch {
      alert("Failed to save attendance.");
    } finally {
      setSavingAtt(false);
    }
  };

  const handleSaveEvaluations = async () => {
    if (!meeting) return;
    setSavingEval(true);
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      
      const evalPromises = members.filter(m => attendance[m.student_id]).map(m => {
        const ev = evaluations[m.student_id] ?? emptyEvaluation();
        return axios.post(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${meeting.project_group_id}/evaluations`, {
          studentId: m.student_id,
          projectMeetingId: Number(id),
          evaluationDate: editDate,
          ideaScore: scoreOrNull(ev.ideaScore),
          implementationScore: scoreOrNull(ev.implementationScore),
          codeQualityScore: scoreOrNull(ev.codeQualityScore),
          documentationScore: scoreOrNull(ev.documentationScore),
          presentationScore: scoreOrNull(ev.presentationScore),
          evaluationRemarks: ev.remarks
        }, h);
      });

      await Promise.all(evalPromises);
      alert("Evaluations submitted successfully!");
    } catch {
      alert("Failed to submit evaluations.");
    } finally {
      setSavingEval(false);
    }
  };

  const handleCancelMeeting = async () => {
    if (!confirm("Are you sure you want to cancel this meeting?")) return;
    setCanceling(true);
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings/${id}/status`, {
        status: "CANCELLED"
      }, { headers: { Authorization: `Bearer ${token}` } });
      setMeeting(prev => prev ? { ...prev, meeting_status: "CANCELLED" } : prev);
      alert("Meeting cancelled.");
    } catch {
      alert("Error cancelling meeting.");
    } finally {
      setCanceling(false);
    }
  };

  const toggleAtt = (studentId: number) => {
    setAttendance(prev => ({ ...prev, [studentId]: !prev[studentId] }));
  };

  const handleEvalChange = (studentId: number, field: string, value: string) => {
    setEvaluations(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], [field]: value }
    }));
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;
  if (!meeting) return <div className="text-center mt-20 text-text-primary">Meeting not found.</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500 pb-10">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4">
          <Button variant="secondary" onClick={() => router.push("/guide/meetings")} className="pl-3 shadow-sm">
            <ChevronLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <Badge variant={meeting.meeting_status === "COMPLETED" ? "success" : meeting.meeting_status === "CANCELLED" ? "danger" : meeting.meeting_status === "RESCHEDULED" ? "info" : "warning"} className="text-sm">
            {meeting.meeting_status}
          </Badge>
        </div>
        {(meeting.meeting_status === "SCHEDULED" || meeting.meeting_status === "RESCHEDULED") && (
          <Button onClick={handleCancelMeeting} disabled={canceling} variant="danger" className="gap-2">
            <XCircle className="w-4 h-4" /> Cancel Meeting
          </Button>
        )}
      </div>

      <PageHeader 
        title={meeting.meeting_purpose} 
        subtitle={`Group ID: ${meeting.project_group_id}`} 
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Col: Details & Attendance */}
        <div className="space-y-6">
          <Card className="p-6 border-t-4 border-t-indigo-500">
            <h3 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-500" /> Meeting Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-text-muted mb-1">Date & Time</label>
                <input type="datetime-local" value={editDate} onChange={e => setEditDate(e.target.value)} className="w-full bg-bg-input border border-border-input rounded-lg p-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent" />
              </div>
              <div>
                <label className="block text-sm font-bold text-text-muted mb-1">Location / Link</label>
                <input type="text" value={editLocation} onChange={e => setEditLocation(e.target.value)} className="w-full bg-bg-input border border-border-input rounded-lg p-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent" />
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <Button onClick={handleSaveDetails} disabled={savingDetails} className="flex items-center gap-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 shadow-none border border-indigo-200">
                <Save className="w-4 h-4" /> {savingDetails ? "Saving..." : "Update Details"}
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-text-primary flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-500" /> Attendance
              </h3>
              <Button onClick={handleSaveAttendance} disabled={savingAtt} className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4" /> {savingAtt ? "Saving..." : "Save & Complete"}
              </Button>
            </div>
            
            <div className="space-y-2 mt-4">
              {members.map(m => (
                <div key={m.student_id} onClick={() => toggleAtt(m.student_id)} className="flex items-center justify-between p-3 border border-border-primary rounded-md cursor-pointer hover:bg-bg-hover transition-colors">
                  <div>
                    <p className="font-semibold text-text-primary transition-colors cursor-pointer">{m.student?.student_name || "Unknown Student"}</p>
                    <p className="text-xs text-text-muted">{m.student?.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-bold ${attendance[m.student_id] ? "text-emerald-500" : "text-danger"}`}>
                      {attendance[m.student_id] ? "Present" : "Absent"}
                    </span>
                    <div className={`w-6 h-6 rounded border flex items-center justify-center ${attendance[m.student_id] ? "bg-emerald-500 border-emerald-600 text-white" : "border-border-primary bg-bg-surface"}`}>
                      {attendance[m.student_id] && <CheckSquare className="w-4 h-4 text-white" />}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Col: Evaluation */}
        <div className="space-y-6">
          <Card className="p-6 border-t-4 border-t-emerald-500">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-text-primary flex items-center gap-2">
                <PenTool className="w-5 h-5 text-emerald-500" /> Student Evaluations
              </h3>
              <Button onClick={handleSaveEvaluations} disabled={savingEval} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white border-0 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <Save className="w-4 h-4" /> {savingEval ? "Submitting..." : "Submit Evaluations"}
              </Button>
            </div>
            <p className="text-xs text-text-muted mb-4">Evaluate the individual performance of each present student (Scores out of 100).</p>
            
            <div className="space-y-6">
              {members.filter(m => attendance[m.student_id]).length === 0 ? (
                <div className="text-center p-6 bg-bg-secondary rounded-lg text-text-muted text-sm border border-border-primary">
                  Mark students as present to evaluate them.
                </div>
              ) : (
                members.filter(m => attendance[m.student_id]).map(m => (
                  <div key={m.student_id} className="p-4 border border-border-primary rounded-xl bg-bg-surface">
                    <h4 className="font-bold text-text-primary mb-3 text-lg border-b border-border-secondary pb-2">{m.student?.student_name}</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                      <div>
                        <label className="block text-[11px] font-bold text-text-muted mb-1">Idea (100)</label>
                        <input type="number" min="0" max="100" value={evaluations[m.student_id]?.ideaScore} onChange={e => handleEvalChange(m.student_id, 'ideaScore', e.target.value)} className="w-full bg-bg-input border border-border-primary rounded p-1.5 text-sm text-text-primary focus:outline-none focus:border-emerald-500" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-text-muted mb-1">Impl (100)</label>
                        <input type="number" min="0" max="100" value={evaluations[m.student_id]?.implementationScore} onChange={e => handleEvalChange(m.student_id, 'implementationScore', e.target.value)} className="w-full bg-bg-input border border-border-primary rounded p-1.5 text-sm text-text-primary focus:outline-none focus:border-emerald-500" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-text-muted mb-1">Code (100)</label>
                        <input type="number" min="0" max="100" value={evaluations[m.student_id]?.codeQualityScore} onChange={e => handleEvalChange(m.student_id, 'codeQualityScore', e.target.value)} className="w-full bg-bg-input border border-border-primary rounded p-1.5 text-sm text-text-primary focus:outline-none focus:border-emerald-500" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-text-muted mb-1">Docs (100)</label>
                        <input type="number" min="0" max="100" value={evaluations[m.student_id]?.documentationScore} onChange={e => handleEvalChange(m.student_id, 'documentationScore', e.target.value)} className="w-full bg-bg-input border border-border-primary rounded p-1.5 text-sm text-text-primary focus:outline-none focus:border-emerald-500" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-text-muted mb-1">Presentation (100)</label>
                        <input type="number" min="0" max="100" value={evaluations[m.student_id]?.presentationScore} onChange={e => handleEvalChange(m.student_id, 'presentationScore', e.target.value)} className="w-full bg-bg-input border border-border-primary rounded p-1.5 text-sm text-text-primary focus:outline-none focus:border-emerald-500" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-text-muted mb-1">Remarks</label>
                      <input type="text" value={evaluations[m.student_id]?.remarks} onChange={e => handleEvalChange(m.student_id, 'remarks', e.target.value)} className="w-full bg-bg-input border border-border-primary rounded p-1.5 text-sm text-text-primary focus:outline-none focus:border-emerald-500" placeholder="Constructive feedback..." />
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
