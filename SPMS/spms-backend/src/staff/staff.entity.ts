import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum StaffRole {
  ADMIN = 'ADMIN',
  GUIDE = 'GUIDE',
}

@Entity('staff')
export class Staff {
  @PrimaryGeneratedColumn()
  staff_id: number;

  @Column({ length: 100 })
  staff_name: string;

  @Column({ length: 15, nullable: true })
  phone: string;

  @Column({ length: 100, unique: true })
  email: string;

  @Column({ length: 255 })
  password_hash: string;

  @Column({ type: 'enum', enum: StaffRole })
  staff_role: StaffRole;

  @Column({ default: true })
  is_active: boolean;

  @Column({ length: 255, nullable: true })
  description: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  created: Date;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  modified: Date;
}
