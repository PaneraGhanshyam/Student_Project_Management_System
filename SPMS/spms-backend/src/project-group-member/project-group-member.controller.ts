import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ProjectGroupMemberService } from './project-group-member.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('project-groups/:groupId/members')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectGroupMemberController {
  constructor(private readonly service: ProjectGroupMemberService) {}

  @Roles('STUDENT', 'ADMIN') // Student leader or admin adds members
  @Post()
  create(@Param('groupId') groupId: string, @Body() data: any) {
    return this.service.create(+groupId, {
      student_id: data.studentId,
      is_group_leader: data.isGroupLeader,
      student_cgpa: data.studentCGPA,
    });
  }

  @Roles('ADMIN', 'GUIDE', 'CONVENER', 'EXPERT', 'STUDENT')
  @Get()
  findByGroup(@Param('groupId') groupId: string) {
    return this.service.findByGroup(+groupId);
  }

  @Roles('STUDENT', 'ADMIN')
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.service.update(+id, {
      is_group_leader: data.isGroupLeader,
      student_cgpa: data.studentCGPA,
    });
  }

  @Roles('STUDENT', 'ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(+id);
  }
}
