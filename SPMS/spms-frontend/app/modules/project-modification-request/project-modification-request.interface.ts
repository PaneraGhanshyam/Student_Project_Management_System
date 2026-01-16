export type ModificationStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "UNDER_REVIEW"
  | "REOPENED"
  | "CLOSED";

export type ModificationType =
  | "CODE"
  | "DOCUMENT"
  | "DESIGN"
  | "OTHER";

export interface ProjectModificationRequest {
  modification_request_id: number;

  project_group_id: number;
  raised_by_staff_id: number;

  request_title: string;
  request_description: string;

  request_type: ModificationType;
  status: ModificationStatus;

  raised_at: string;
  last_updated_at: string;
}
