import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectGroup, ProjectStatus } from './project-group.entity';
import { ProjectGroupMemberService } from '../project-group-member/project-group-member.service';

@Injectable()
export class ProjectGroupService {
  constructor(
    @InjectRepository(ProjectGroup)
    private repo: Repository<ProjectGroup>,
    private readonly memberService: ProjectGroupMemberService,
  ) {}

  async create(data: Partial<ProjectGroup>, leaderId?: number, memberIds: number[] = []): Promise<ProjectGroup> {
    const group = this.repo.create({ ...data, project_status: ProjectStatus.CREATED });
    const savedGroup = await this.repo.save(group);

    if (leaderId) {
      await this.memberService.create(savedGroup.project_group_id, {
        student_id: leaderId,
        is_group_leader: true,
      });
    }

    if (memberIds && memberIds.length > 0) {
      for (const mId of memberIds) {
        if (mId !== leaderId) {
          await this.memberService.create(savedGroup.project_group_id, {
            student_id: mId,
            is_group_leader: false,
          });
        }
      }
    }

    return savedGroup;
  }

  async findAll(query?: any): Promise<ProjectGroup[]> {
    const where: any = {};
    if (query?.projectTypeId) where.project_type_id = query.projectTypeId;
    if (query?.status) where.project_status = query.status;
    if (query?.guideId) where.guide_staff_id = query.guideId;

    return this.repo.find({ where });
  }

  async findOne(id: number): Promise<any> {
    const group = await this.repo.findOne({
      where: { project_group_id: id },
    });
    if (!group) throw new NotFoundException('Project Group not found');

    let result: any = { ...group };
    if (group.guide_staff_id) {
      const guideData = await this.repo.manager.query(
        `SELECT staff_name, email FROM staff WHERE staff_id = ?`,
        [group.guide_staff_id]
      );
      if (guideData && guideData.length > 0) {
        result.guide = guideData[0];
      }
    }

    if (group.project_type_id) {
      const typeData = await this.repo.manager.query(
        `SELECT project_type_name FROM project_type WHERE project_type_id = ?`,
        [group.project_type_id]
      );
      if (typeData && typeData.length > 0) {
        result.project_type_name = typeData[0].project_type_name;
      }
    }

    const membersData = await this.repo.manager.query(
      `SELECT s.student_id, s.student_name, s.email, s.enrollment_number, gm.is_group_leader
       FROM project_group_member gm 
       JOIN student s ON gm.student_id = s.student_id 
       WHERE gm.project_group_id = ?`,
      [id]
    );
    result.members = (membersData || []).map((member: any) => ({
      ...member,
      is_group_leader: member.is_group_leader === 1 || member.is_group_leader === true,
    }));

    return result;
  }

  async update(id: number, data: Partial<ProjectGroup>): Promise<ProjectGroup> {
    await this.findOne(id);
    await this.repo.update(id, data);
    return this.findOne(id);
  }

  async approve(id: number, guideId?: number): Promise<ProjectGroup> {
    const group = await this.findOne(id);
    group.project_status = ProjectStatus.APPROVED;
    if (guideId) {
      group.guide_staff_id = guideId;
    }
    return this.repo.save(group);
  }

  async reject(id: number, guideId?: number): Promise<ProjectGroup> {
    const group = await this.findOne(id);
    group.project_status = ProjectStatus.REJECTED;
    if (guideId) {
      group.guide_staff_id = guideId;
    }
    return this.repo.save(group);
  }



  async submitGithub(id: number, url: string): Promise<ProjectGroup> {
    const group = await this.findOne(id);
    group.github_repo_url = url;
    if (!group.github_submitted_at) {
      group.github_submitted_at = new Date();
    }
    group.github_updated_at = new Date();
    return this.repo.save(group);
  }
}
