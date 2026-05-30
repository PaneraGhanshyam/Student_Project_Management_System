"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../../components/ui/PageHeader";
import { Card } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import DataTable from "../../components/ui/DataTable";
import PendingApprovalLock from "../../components/ui/PendingApprovalLock";
import { CalendarCheck, ShieldAlert, FileText, PieChart, UserCheck, Calendar } from "lucide-react";

export default function StudentAttendance() {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [groupId, setGroupId] = useState<number | null>(null);
  const [group, setGroup] = useState<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };

        const pRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/students/profile`, h);
        const stId = pRes.data.student_id;
        const projectGroupId = pRes.data.project_group_id;
        setGroupId(projectGroupId);

        if (projectGroupId) {
          const groupRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${projectGroupId}`, h);
          setGroup(groupRes.data);
        }

        if (stId) {
          const aRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-meetings/attendance/student/${stId}`, h);
          // Sort by meeting date descending
          const sorted = (aRes.data || []).sort((a: any, b: any) => {
            const dateA = new Date(a.meeting?.meeting_datetime || 0).getTime();
            const dateB = new Date(b.meeting?.meeting_datetime || 0).getTime();
            return dateB - dateA;
          });
          setAttendance(sorted);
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

  if (group?.project_status === "CREATED") {
    return <PendingApprovalLock />;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PRESENT": return "success";
      case "ABSENT": return "danger";
      case "LATE": return "warning";
      case "EXCUSED": return "info";
      default: return "neutral";
    }
  };

  const presentCount = attendance.filter((a) => a.attendance_status === "PRESENT").length;
  const totalMeetings = attendance.length;
  const attendanceRate = totalMeetings > 0 ? ((presentCount / totalMeetings) * 100).toFixed(0) : "0";

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <PageHeader
        title="My Attendance"
        subtitle="Track your presence in scheduled project meetings with your guide."
      />

      {!groupId ? (
        <Card className="p-10 text-center flex flex-col items-center">
          <ShieldAlert className="w-12 h-12 text-orange-400 mb-4" />
          <h3 className="text-xl text-text-primary font-bold">No Group</h3>
          <p className="text-text-muted mt-2">Join a project group to participate in meetings.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Summary Card */}
          <Card className="md:col-span-1 p-6 flex flex-col items-center justify-center text-center border-t-4 border-t-emerald-500">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                <UserCheck className="w-7 h-7 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-text-muted font-medium">Attendance Rate</p>
                <p className="text-3xl font-bold text-text-primary">{attendanceRate}%</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 mt-6">
              <div className="w-14 h-14 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                <Calendar className="w-7 h-7 text-indigo-400" />
              </div>
              <div>
                <p className="text-sm text-text-muted font-medium">Total Meetings</p>
                <p className="text-3xl font-bold text-text-primary">{totalMeetings}</p>
              </div>
            </div>
          </Card>

          {/* History Table */}
          <Card className="md:col-span-3 overflow-hidden">
            {attendance.length === 0 ? (
              <div className="p-10 text-center flex flex-col items-center">
                <Calendar className="w-12 h-12 text-indigo-500/50 mb-4" />
                <p className="text-text-muted">No attendance records found yet.</p>
              </div>
            ) : (
              <DataTable
                columns={[
                  {
                    key: "meeting",
                    header: "Meeting Date",
                    render: (val: any) => val?.meeting?.meeting_datetime ? new Date(val.meeting.meeting_datetime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : "Unknown",
                  },
                  {
                    key: "purpose",
                    header: "Purpose",
                    render: (val: any) => <span className="text-text-muted italic">{val?.meeting?.meeting_purpose || "Regular Sync"}</span>,
                  },
                  {
                    key: "attendance_status",
                    header: "Status",
                    render: (item: any) => (
                      <Badge variant={getStatusColor(item.attendance_status)}>
                        {item.attendance_status}
                      </Badge>
                    ),
                  },
                  {
                    key: "remarks",
                    header: "Remarks",
                    render: (item: any) => <span className="text-sm">{item.remarks || "—"}</span>,
                  },
                ]}
                data={attendance}
                keyField="attendance_id"
              />
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
