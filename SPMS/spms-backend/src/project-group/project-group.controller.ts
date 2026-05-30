import { Controller, Get, Post, Put, Patch, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ProjectGroupService } from './project-group.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('project-groups')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectGroupController {
  constructor(private readonly service: ProjectGroupService) {}

  @Roles('STUDENT') // Only student leaders create groups
  @Post()
  create(@Body() data: any, @Request() req: any) {
    return this.service.create({
      project_group_name: data.group_name,
      project_title: data.project_title,
      project_area: data.project_area,
      project_description: data.description,
      project_type_id: data.projectTypeId,
      github_repo_url: data.githubUrl,
      github_submitted_at: data.githubUrl ? new Date() : undefined,
    }, req.user.userId, data.memberIds);
  }

  @Roles('ADMIN', 'GUIDE', 'STUDENT')
  @Get()
  findAll(@Query() query: any) {
    return this.service.findAll(query);
  }

  @Roles('ADMIN', 'GUIDE', 'STUDENT')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
  }

  @Roles('STUDENT', 'ADMIN') // Student Leader or Admin can update
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.service.update(+id, data);
  }

  @Roles('GUIDE')
  @Patch(':id/approve')
  approve(@Param('id') id: string, @Request() req: any) {
    return this.service.approve(+id, req.user.userId);
  }

  @Roles('GUIDE')
  @Patch(':id/reject')
  reject(@Param('id') id: string, @Request() req: any) {
    return this.service.reject(+id, req.user.userId);
  }

  @Roles('STUDENT') // Leader updates github link
  @Patch(':id/github')
  submitGithub(@Param('id') id: string, @Body('githubUrl') url: string) {
    return this.service.submitGithub(+id, url);
  }
}
