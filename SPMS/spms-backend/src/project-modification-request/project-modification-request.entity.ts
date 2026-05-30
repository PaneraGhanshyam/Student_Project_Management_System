import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum ModificationRequestType {
  CODE = 'CODE',
  DOCUMENT = 'DOCUMENT',
  DESIGN = 'DESIGN',
  OTHER = 'OTHER',
}

export enum ModificationRequestStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  UNDER_REVIEW = 'UNDER_REVIEW',
  REOPENED = 'REOPENED',
  CLOSED = 'CLOSED',
}

@Entity('project_modification_request')
export class ProjectModificationRequest {
  @PrimaryGeneratedColumn()
  modification_request_id: number;

  @Column()
  project_group_id: number;

  @Column()
  raised_by_staff_id: number;

  @Column({ length: 150 })
  request_title: string;

  @Column({ type: 'text' })
  request_description: string;

  @Column({ type: 'enum', enum: ModificationRequestType })
  request_type: ModificationRequestType;

  @Column({ type: 'enum', enum: ModificationRequestStatus, default: ModificationRequestStatus.OPEN })
  status: ModificationRequestStatus;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  raised_at: Date;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  last_updated_at: Date;
}
