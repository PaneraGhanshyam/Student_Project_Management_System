import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectModificationConversation } from './project-modification-conversation.entity';

@Injectable()
export class ProjectModificationConversationService {
  constructor(
    @InjectRepository(ProjectModificationConversation)
    private repo: Repository<ProjectModificationConversation>,
  ) {}

  async create(requestId: number, data: Partial<ProjectModificationConversation>): Promise<ProjectModificationConversation> {
    const message = this.repo.create({
      modification_request_id: requestId,
      sender_type: data.sender_type,
      sender_id: data.sender_id,
      message: data.message,
    });
    return this.repo.save(message);
  }

  async findByRequest(requestId: number): Promise<ProjectModificationConversation[]> {
    return this.repo.find({
      where: { modification_request_id: requestId },
      order: { created_at: 'ASC' },
    });
  }
}
