export type StaffRole = "ADMIN" | "GUIDE" | "CONVENER" | "EXPERT";

export interface Staff {
  staff_id: number;
  staff_name: string;
  phone?: string;
  email: string;
  staff_role: StaffRole;
  is_active: boolean;
  description?: string;
  created: string;
  modified: string;
}
