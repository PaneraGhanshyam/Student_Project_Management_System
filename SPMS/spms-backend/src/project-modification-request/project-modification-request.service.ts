import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectModificationRequest, ModificationRequestStatus } from './project-modification-request.entity';

@Injectable()
export class ProjectModificationRequestService {
  constructor(
    @InjectRepository(ProjectModificationRequest)
    private repo: Repository<ProjectModificationRequest>,
  ) {}

  async create(groupId: number, data: Partial<ProjectModificationRequest>): Promise<ProjectModificationRequest> {
    const request = this.repo.create({
      project_group_id: groupId,
      raised_by_staff_id: data.raised_by_staff_id,
      request_title: data.request_title,
      request_description: data.request_description,
      request_type: data.request_type,
      status: ModificationRequestStatus.OPEN,
    });
    return this.repo.save(request);
  }

  async findByGroup(groupId: number): Promise<ProjectModificationRequest[]> {
    return this.repo.find({
      where: { project_group_id: groupId },
    });
  }

  async findOne(id: number): Promise<ProjectModificationRequest> {
    const request = await this.repo.findOne({
      where: { modification_request_id: id },
    });
    if (!request) throw new NotFoundException('Modification request not found');
    return request;
  }

  async updateStatus(id: number, status: ModificationRequestStatus): Promise<ProjectModificationRequest> {
    const request = await this.findOne(id);
    request.status = status;
    return this.repo.save(request);
  }

  async review(id: number, status: ModificationRequestStatus): Promise<ProjectModificationRequest> {
    const request = await this.findOne(id);
    request.status = status;
    return this.repo.save(request);
  }
}
