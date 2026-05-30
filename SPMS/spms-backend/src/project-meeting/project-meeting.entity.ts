import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum MeetingStatus {
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  RESCHEDULED = 'RESCHEDULED',
}

@Entity('project_meeting')
export class ProjectMeeting {
  @PrimaryGeneratedColumn()
  project_meeting_id: number;

  @Column()
  project_group_id: number;

  @Column()
  guide_staff_id: number;

  @Column({ type: 'datetime' })
  meeting_datetime: Date;

  @Column({ length: 150 })
  meeting_purpose: string;

  @Column({ length: 100, nullable: true })
  meeting_location: string;

  @Column({ type: 'enum', enum: MeetingStatus, default: MeetingStatus.SCHEDULED })
  meeting_status: MeetingStatus;

  @Column({ length: 255, nullable: true })
  meeting_status_description: string;

  @Column({ type: 'datetime' })
  meeting_status_datetime: Date;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  created: Date;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  modified: Date;
}
