import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum SenderType {
  STAFF = 'STAFF',
  STUDENT = 'STUDENT',
}

@Entity('project_modification_conversation')
export class ProjectModificationConversation {
  @PrimaryGeneratedColumn()
  conversation_id: number;

  @Column()
  modification_request_id: number;

  @Column({ type: 'enum', enum: SenderType })
  sender_type: SenderType;

  @Column()
  sender_id: number;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;
}
