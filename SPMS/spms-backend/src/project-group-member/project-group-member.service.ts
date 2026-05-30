import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectGroupMember } from './project-group-member.entity';

@Injectable()
export class ProjectGroupMemberService {
  constructor(
    @InjectRepository(ProjectGroupMember)
    private repo: Repository<ProjectGroupMember>,
  ) {}

  async create(groupId: number, data: Partial<ProjectGroupMember>): Promise<ProjectGroupMember> {
    const member = this.repo.create({
      project_group_id: groupId,
      student_id: data.student_id,
      is_group_leader: data.is_group_leader || false,
      student_cgpa: data.student_cgpa,
      description: data.description,
    });
    return this.repo.save(member);
  }

  async findByGroup(groupId: number): Promise<any[]> {
    const rawMembers = await this.repo.manager.query(
      `SELECT m.*, s.student_name, s.email, s.enrollment_number 
       FROM project_group_member m 
       LEFT JOIN student s ON m.student_id = s.student_id 
       WHERE m.project_group_id = ?`,
      [groupId]
    );

    return rawMembers.map((m: any) => ({
      ...m,
      is_group_leader: m.is_group_leader === 1 || m.is_group_leader === true,
      student: {
        student_name: m.student_name,
        email: m.email,
        enrollment_no: m.enrollment_number,
      }
    }));
  }

  async update(id: number, data: Partial<ProjectGroupMember>): Promise<ProjectGroupMember> {
    await this.repo.update(id, data);
    const member = await this.repo.findOne({ where: { project_group_member_id: id } });
    if (!member) throw new NotFoundException('Member not found');
    return member;
  }

  async remove(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
