import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('student')
export class Student {
  @PrimaryGeneratedColumn()
  student_id: number;

  @Column({ length: 100 })
  student_name: string;

  @Column({ length: 15, nullable: true })
  phone: string;

  @Column({ length: 100, unique: true })
  email: string;

  @Column({ length: 50, unique: true, nullable: true })
  enrollment_number: string;

  @Column({ length: 255 })
  password_hash: string;

  @Column({ default: true })
  is_active: boolean;

  @Column({ length: 255, nullable: true })
  description: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  created: Date;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  modified: Date;
}
