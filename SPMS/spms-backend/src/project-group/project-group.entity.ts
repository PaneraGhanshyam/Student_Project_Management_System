import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum ProjectStatus {
  CREATED = 'CREATED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
}

@Entity('project_group')
export class ProjectGroup {
  @PrimaryGeneratedColumn()
  project_group_id: number;

  @Column({ length: 100 })
  project_group_name: string;

  @Column()
  project_type_id: number;

  @Column({ nullable: true })
  guide_staff_id: number;

  @Column({ length: 150 })
  project_title: string;

  @Column({ length: 100 })
  project_area: string;

  @Column({ type: 'text' })
  project_description: string;

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  average_cpi: number;



  @Column({ length: 255, nullable: true })
  github_repo_url: string;

  @Column({ type: 'datetime', nullable: true })
  github_submitted_at: Date;

  @Column({ type: 'datetime', nullable: true })
  github_updated_at: Date;

  @Column({ type: 'enum', enum: ProjectStatus, default: ProjectStatus.CREATED })
  project_status: ProjectStatus;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  created: Date;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  modified: Date;
}
