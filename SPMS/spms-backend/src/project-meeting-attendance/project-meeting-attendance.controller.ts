import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { ProjectMeetingAttendanceService } from './project-meeting-attendance.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('project-meetings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectMeetingAttendanceController {
  constructor(private readonly service: ProjectMeetingAttendanceService) {}

  @Roles('GUIDE')
  @Post(':meetingId/attendance')
  markAttendance(@Param('meetingId') meetingId: string, @Body() attendances: any[]) {
    return this.service.markAttendance(+meetingId, attendances);
  }

  @Roles('ADMIN', 'GUIDE', 'STUDENT')
  @Get(':meetingId/attendance')
  findByMeeting(@Param('meetingId') meetingId: string) {
    return this.service.findByMeeting(+meetingId);
  }

  @Roles('ADMIN', 'GUIDE', 'STUDENT')
  @Get('attendance/student/:studentId')
  findByStudent(@Param('studentId') studentId: string) {
    return this.service.findByStudent(+studentId);
  }
}
