export type MeetingStatus =
  | "SCHEDULED"
  | "COMPLETED"
  | "CANCELLED";

export interface ProjectMeeting {
  project_meeting_id: number;

  project_group_id: number;
  guide_staff_id: number;

  meeting_datetime: string;
  meeting_purpose: string;
  meeting_location?: string;

  meeting_notes?: string;

  meeting_status: MeetingStatus;
  meeting_status_description?: string;
  meeting_status_datetime: string;

  created: string;
  modified: string;
}
