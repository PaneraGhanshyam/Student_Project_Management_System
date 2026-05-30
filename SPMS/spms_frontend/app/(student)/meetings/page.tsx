"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../../components/ui/PageHeader";
import { Card } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import DataTable from "../../components/ui/DataTable";
import Button from "../../components/ui/Button";
import PendingApprovalLock from "../../components/ui/PendingApprovalLock"; // Added import
import { Calendar, Video, Clock, ShieldAlert, MapPin } from "lucide-react";

interface StudentProfile {
  student_id: number;
  project_groups?: number[];
}

interface ProjectGroup {
  project_group_id: number;
  project_group_name?: string;
  project_status?: string;
}

interface Meeting {
  project_meeting_id: number;
  project_group_id: number;
  meeting_datetime: string;
  meeting_purpose?: string;
  meeting_location?: string;
  meeting_link?: string;
  meeting_status?: string;
  remarks?: string;
  is_present?: boolean;
  att_remarks?: string;
}

interface Attendance {
  project_meeting_attendance_id?: number;
  project_meeting_id: number;
  is_present?: boolean;
  attendance_remarks?: string;
}

export default function StudentMeetings() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [groupIds, setGroupIds] = useState<number[]>([]);
  const [groups, setGroups] = useState<ProjectGroup[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };

        const pRes = await axios.get<StudentProfile>(`${process.env.NEXT_PUBLIC_API_URL}/students/profile`, h);
        const myGroupIds = Array.from(new Set(pRes.data.project_groups || []));
        setGroupIds(myGroupIds);

        if (myGroupIds.length > 0) {
          const groupResults = await Promise.all(
            myGroupIds.map((groupId) =>
              axios.get<ProjectGroup>(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${groupId}`, h)
                .then((res) => res.data)
                .catch(() => null)
            )
          );
          const loadedGroups = groupResults.filter((group): group is ProjectGroup => group !== null);
          setGroups(loadedGroups);

          const mRes = await axios.get<Meeting[]>(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings`, h);
          setMeetings((mRes.data || []).filter((m) => myGroupIds.includes(m.project_group_id)));
          
          const aRes = await axios.get<Attendance[]>(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings/attendance/student/${pRes.data.student_id}`, h);
          setAttendance(aRes.data || []);
        }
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

  const activeGroups = groups.filter((group) => group.project_status !== "REJECTED");

  // Keep the approval lock only when every group is still waiting.
  if (groupIds.length > 0 && activeGroups.length > 0 && activeGroups.every((group) => group.project_status === "CREATED")) {
    return <PendingApprovalLock />;
  }

  if (groupIds.length > 0 && groups.length > 0 && groups.every((group) => group.project_status === "REJECTED")) {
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
              Your project proposal has been <strong className="text-red-400">REJECTED</strong> by a faculty member. Meetings are disabled for rejected projects.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const groupNameById = new Map(groups.map((group) => [group.project_group_id, group.project_group_name]));

  const isUpcomingMeeting = (meeting: Meeting) =>
    meeting.meeting_status === "SCHEDULED" ||
    meeting.meeting_status === "RESCHEDULED" ||
    !meeting.meeting_status;

  const isHistoryMeeting = (meeting: Meeting) =>
    meeting.meeting_status === "COMPLETED" ||
    meeting.meeting_status === "CANCELLED";

  const upcomingMeetings = meetings
    .filter((m) => isUpcomingMeeting(m))
    .sort((a, b) => new Date(a.meeting_datetime).getTime() - new Date(b.meeting_datetime).getTime());
  const pastMeetings = meetings
    .filter((m) => isHistoryMeeting(m))
    .sort((a, b) => new Date(b.meeting_datetime).getTime() - new Date(a.meeting_datetime).getTime())
    .map(m => {
      const att = attendance
        .filter(a => a.project_meeting_id === m.project_meeting_id)
        .sort((a, b) => (b.project_meeting_attendance_id || 0) - (a.project_meeting_attendance_id || 0))[0];
      return { ...m, is_present: att?.is_present, att_remarks: att?.attendance_remarks };
    });

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader
        title="Project Meetings"
        subtitle="Track upcoming and past meetings with your faculty guide."
      />

      {groupIds.length === 0 ? (
        <Card className="p-10 text-center flex flex-col items-center">
          <Calendar className="w-12 h-12 text-indigo-400 mb-4" />
          <h3 className="text-xl text-text-primary font-bold">No Group</h3>
          <p className="text-text-muted mt-2">Join or create a project group to see meetings.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Column */}
          <div className="lg:col-span-1 space-y-4">
            <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" /> Upcoming ({upcomingMeetings.length})
            </h3>

            {upcomingMeetings.length === 0 ? (
              <Card className="p-6 text-center">
                <p className="text-text-muted text-sm">No upcoming meetings.</p>
              </Card>
            ) : (
              upcomingMeetings.map((m) => (
                <Card key={m.project_meeting_id} className="p-5 border-l-4 border-l-indigo-500 hover:scale-[1.02] transition-transform">
                  <div className="flex justify-between items-start mb-3">
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                        Group ID: {m.project_group_id}{groupNameById.get(m.project_group_id) ? ` · ${groupNameById.get(m.project_group_id)}` : ""}
                      </p>
                      <h4 className="text-text-primary font-bold text-base">
                        Purpose: {m.meeting_purpose || "Meeting"}
                      </h4>
                      <p className="text-sm text-text-secondary mt-1">
                        {new Date(m.meeting_datetime).toLocaleDateString()} at {new Date(m.meeting_datetime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                      <p className="text-sm text-text-secondary mt-1 flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-text-muted" /> {m.meeting_location || "TBA"}
                      </p>
                    </div>
                    <Badge variant={m.meeting_status === "RESCHEDULED" ? "warning" : m.meeting_status === "CANCELLED" ? "danger" : "info"}>
                      {m.meeting_status}
                    </Badge>
                  </div>
                  {m.meeting_link && (
                    <a href={m.meeting_link} target="_blank" rel="noreferrer">
                      <Button variant="secondary" size="sm" className="w-full justify-center gap-2">
                        <Video className="w-4 h-4" /> Join Meeting
                      </Button>
                    </a>
                  )}
                </Card>
              ))
            )}
          </div>

          {/* Past History */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-400" /> History ({pastMeetings.length})
            </h3>

            {pastMeetings.length === 0 ? (
              <Card className="p-6 text-center">
                <p className="text-text-muted text-sm">No past meetings yet.</p>
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <DataTable
                  columns={[
                    {
                      key: "groupId",
                      header: "Project Group ID",
                      render: (m) => (
                        <div>
                          <span className="font-semibold text-text-primary">{m.project_group_id}</span>
                          {groupNameById.get(m.project_group_id) && (
                            <p className="text-xs text-text-muted mt-1">{groupNameById.get(m.project_group_id)}</p>
                          )}
                        </div>
                      )
                    },
                    {
                      key: "purpose",
                      header: "Meeting Purpose",
                      render: (m) => <span className="font-semibold text-text-primary">{m.meeting_purpose || "Regular Sync"}</span>
                    },
                    {
                      key: "datetime",
                      header: "Date & Time",
                      render: (m) => new Date(m.meeting_datetime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
                    },
                    {
                      key: "location",
                      header: "Location",
                      render: (m) => <span className="text-text-muted">{m.meeting_location || "TBA"}</span>
                    },
                    {
                      key: "attendance",
                      header: "Attendance",
                      render: (m) => {
                        if (m.is_present === undefined) return <span className="text-text-muted text-sm">Not Marked</span>;
                        return m.is_present ? <Badge variant="success">Present</Badge> : <Badge variant="danger">Absent</Badge>;
                      }
                    },
                    {
                      key: "remarks",
                      header: "Guide Remarks",
                      render: (m) => (
                        <span className="text-text-secondary italic text-sm">
                          {m.remarks || m.att_remarks || "No remarks."}
                        </span>
                      ),
                    },
                  ]}
                  data={pastMeetings}
                  keyField="project_meeting_id"
                />
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
