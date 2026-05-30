import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('project_meeting_attendance')
export class ProjectMeetingAttendance {
  @PrimaryGeneratedColumn()
  project_meeting_attendance_id: number;

  @Column()
  project_meeting_id: number;

  @Column()
  student_id: number;

  @Column()
  is_present: boolean;

  @Column({ length: 50, nullable: true })
  attendance_remarks: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  created: Date;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  modified: Date;
}
