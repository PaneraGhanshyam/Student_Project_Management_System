export interface ProjectGroupMember {
  project_group_member_id: number;

  project_group_id: number;
  student_id: number;

  is_group_leader: boolean;
  student_cgpa?: number;

  description?: string;

  created: string;
  modified: string;
}
