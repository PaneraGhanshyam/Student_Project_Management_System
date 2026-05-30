import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectMeeting, MeetingStatus } from './project-meeting.entity';

@Injectable()
export class ProjectMeetingService {
  constructor(
    @InjectRepository(ProjectMeeting)
    private repo: Repository<ProjectMeeting>,
  ) {}

  async create(data: Partial<ProjectMeeting>): Promise<ProjectMeeting> {
    const meeting = this.repo.create({ ...data, meeting_status: MeetingStatus.SCHEDULED });
    return this.repo.save(meeting);
  }

  async findAll(query?: any): Promise<ProjectMeeting[]> {
    const where: any = {};
    if (query?.guideId) where.guide_staff_id = query.guideId;
    if (query?.groupId) where.project_group_id = query.groupId;
    if (query?.status) where.meeting_status = query.status;

    return this.repo.find({ where });
  }

  async findOne(id: number): Promise<ProjectMeeting> {
    const meeting = await this.repo.findOne({
      where: { project_meeting_id: id },
    });
    if (!meeting) throw new NotFoundException('Meeting not found');
    return meeting;
  }

  async update(id: number, data: Partial<ProjectMeeting>): Promise<ProjectMeeting> {
    const existing = await this.findOne(id);
    if (data.meeting_datetime && new Date(data.meeting_datetime).getTime() !== new Date(existing.meeting_datetime).getTime()) {
      data.meeting_status = MeetingStatus.RESCHEDULED;
    }
    await this.repo.update(id, data);
    return this.findOne(id);
  }

  async updateStatus(id: number, status: MeetingStatus): Promise<ProjectMeeting> {
    const meeting = await this.findOne(id);
    meeting.meeting_status = status;
    meeting.meeting_status_datetime = new Date();
    const saved = await this.repo.save(meeting);

    // Auto-transition project group to IN_PROGRESS after the first meeting is completed
    if (status === MeetingStatus.COMPLETED) {
      await this.repo.manager.query(
        `UPDATE project_group SET project_status = 'IN_PROGRESS' WHERE project_group_id = ? AND project_status = 'APPROVED'`,
        [meeting.project_group_id]
      );
    }

    return saved;
  }
}
