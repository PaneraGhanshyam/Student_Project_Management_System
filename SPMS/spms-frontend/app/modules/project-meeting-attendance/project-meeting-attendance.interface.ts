export interface ProjectMeetingAttendance {
  project_meeting_attendance_id: number;

  project_meeting_id: number;
  student_id: number;

  is_present: boolean;
  attendance_remarks?: string;

  created: string;
  modified: string;
}
