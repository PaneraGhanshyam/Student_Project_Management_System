import { Controller, Get, Post, Patch, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ProjectModificationRequestService } from './project-modification-request.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ModificationRequestStatus } from './project-modification-request.entity';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectModificationRequestController {
  constructor(private readonly service: ProjectModificationRequestService) {}

  @Roles('GUIDE', 'EXPERT')
  @Post('project-groups/:groupId/modification-requests')
  create(@Param('groupId') groupId: string, @Body() data: any, @Request() req: any) {
    return this.service.create(+groupId, {
      raised_by_staff_id: req.user.sub,
      request_title: data.requestTitle,
      request_description: data.requestDescription,
      request_type: data.requestType,
    });
  }

  @Roles('ADMIN', 'GUIDE', 'CONVENER', 'EXPERT', 'STUDENT')
  @Get('project-groups/:groupId/modification-requests')
  findByGroup(@Param('groupId') groupId: string) {
    return this.service.findByGroup(+groupId);
  }

  @Roles('ADMIN', 'GUIDE', 'CONVENER', 'EXPERT', 'STUDENT')
  @Get('modification-requests/:id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
  }

  @Roles('STUDENT')
  @Patch('modification-requests/:id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: ModificationRequestStatus) {
    return this.service.updateStatus(+id, status);
  }

  @Roles('GUIDE', 'EXPERT')
  @Patch('modification-requests/:id/review')
  review(@Param('id') id: string, @Body('status') status: ModificationRequestStatus) {
    return this.service.review(+id, status);
  }
}
