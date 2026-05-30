import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

export enum EvaluationStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  ACCEPTED = 'ACCEPTED',
}

export enum Grade {
  A_PLUS = 'A+',
  A = 'A',
  B_PLUS = 'B+',
  B = 'B',
  C = 'C',
  F = 'F',
}

@Entity('project_group_evaluation')
@Index('IDX_project_group_evaluation_group_student', ['project_group_id', 'student_id'], { unique: true })
export class ProjectGroupEvaluation {
  @PrimaryGeneratedColumn()
  evaluation_id: number;

  @Column()
  project_group_id: number;

  @Column()
  guide_staff_id: number;

  @Column()
  student_id: number;

  @Column()
  project_meeting_id: number;

  @Column({ default: 1 })
  evaluation_round: number;

  @Column({ type: 'date' })
  evaluation_date: Date;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  idea_score: number | null;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  implementation_score: number | null;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  code_quality_score: number | null;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  documentation_score: number | null;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  presentation_score: number | null;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  total_score: number | null;

  @Column({ type: 'enum', enum: Grade, nullable: true })
  grade: Grade | null;

  @Column({ type: 'text', nullable: true })
  evaluation_remarks: string | null;

  @Column({ type: 'enum', enum: EvaluationStatus, default: EvaluationStatus.DRAFT })
  evaluation_status: EvaluationStatus;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  created: Date;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  modified: Date;
}
