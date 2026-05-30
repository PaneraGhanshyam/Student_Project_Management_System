import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('project_type')
export class ProjectType {
  @PrimaryGeneratedColumn()
  project_type_id!: number;

  @Column({ length: 50 })
  project_type_name!: string;

  @Column({ nullable: true, length: 255 })
  description!: string;

  @Column({ default: true })
  is_active!: boolean;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  created!: Date;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  modified!: Date;
}
