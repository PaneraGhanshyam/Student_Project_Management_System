import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectMeetingAttendanceService } from './project-meeting-attendance.service';
import { ProjectMeetingAttendanceController } from './project-meeting-attendance.controller';
import { ProjectMeetingAttendance } from './project-meeting-attendance.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectMeetingAttendance])],
  controllers: [ProjectMeetingAttendanceController],
  providers: [ProjectMeetingAttendanceService],
  exports: [ProjectMeetingAttendanceService],
})
export class ProjectMeetingAttendanceModule {}
