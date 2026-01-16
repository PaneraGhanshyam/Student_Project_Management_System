export type ProjectStatus =
  | "CREATED"
  | "APPROVED"
  | "IN_PROGRESS"
  | "COMPLETED";

export interface ProjectGroup {
  project_group_id: number;
  project_group_name: string;

  project_type_id: number;
  guide_staff_id: number;

  project_title: string;
  project_area: string;
  project_description: string;

  average_cpi?: number;

  convener_staff_id?: number;
  expert_staff_id?: number;

  github_repo_url?: string;
  github_submitted_at?: string;
  github_updated_at?: string;

  project_status: ProjectStatus;

  created: string;
  modified: string;
}
