import { Controller, Get, Post, Put, Patch, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ProjectGroupEvaluationService } from './project-group-evaluation.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectGroupEvaluationController {
  constructor(private readonly service: ProjectGroupEvaluationService) {}

  @Roles('GUIDE')
  @Post('project-groups/:groupId/evaluations')
  create(@Param('groupId') groupId: string, @Body() data: any, @Request() req: any) {
    return this.service.create(+groupId, req.user.userId, data);
  }

  @Roles('ADMIN', 'GUIDE', 'STUDENT')
  @Get('project-groups/:groupId/evaluations')
  findByGroup(@Param('groupId') groupId: string) {
    return this.service.findByGroup(+groupId);
  }

  @Roles('ADMIN', 'GUIDE')
  @Get('evaluations/:evalId')
  findOne(@Param('evalId') evalId: string) {
    return this.service.findOne(+evalId);
  }

  @Roles('GUIDE', 'STUDENT')
  @Get('project-groups/:groupId/evaluations/latest')
  findLatest(@Param('groupId') groupId: string) {
    return this.service.findLatest(+groupId);
  }

  @Roles('GUIDE')
  @Put('evaluations/:evalId')
  update(@Param('evalId') evalId: string, @Body() data: any, @Request() req: any) {
    return this.service.update(+evalId, req.user.userId, data);
  }

  @Roles('GUIDE')
  @Patch('evaluations/:evalId/submit')
  submit(@Param('evalId') evalId: string, @Request() req: any) {
    return this.service.submit(+evalId, req.user.userId);
  }

  @Roles('ADMIN')
  @Patch('evaluations/:evalId/accept')
  accept(@Param('evalId') evalId: string) {
    return this.service.accept(+evalId);
  }

  @Roles('ADMIN')
  @Get('admin/evaluations/report')
  report() {
    return this.service.findAllForReport();
  }
}
