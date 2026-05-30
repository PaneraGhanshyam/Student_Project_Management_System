import { Controller, Get, Post, Put, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ProjectMeetingService } from './project-meeting.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { MeetingStatus } from './project-meeting.entity';

@Controller('project-meetings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectMeetingController {
  constructor(private readonly service: ProjectMeetingService) {}

  @Roles('GUIDE')
  @Post()
  create(@Body() data: any) {
    return this.service.create({
      project_group_id: data.groupId,
      guide_staff_id: data.guideId,
      meeting_datetime: data.meetingDateTime,
      meeting_location: data.location,
      meeting_purpose: data.purpose,
      meeting_status_datetime: new Date(),
    });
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

  @Roles('GUIDE')
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.service.update(+id, {
      meeting_datetime: data.meetingDateTime,
      meeting_location: data.location,
      meeting_purpose: data.purpose,
    });
  }

  @Roles('GUIDE')
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() data: { status: MeetingStatus }) {
    return this.service.updateStatus(+id, data.status);
  }
}
