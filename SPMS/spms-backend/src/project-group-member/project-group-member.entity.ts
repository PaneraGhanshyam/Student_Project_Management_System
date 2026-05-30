import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('project_group_member')
export class ProjectGroupMember {
  @PrimaryGeneratedColumn()
  project_group_member_id: number;

  @Column()
  project_group_id: number;

  @Column()
  student_id: number;

  @Column({ default: false })
  is_group_leader: boolean;

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  student_cgpa: number;

  @Column({ length: 255, nullable: true })
  description: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  created: Date;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  modified: Date;
}
