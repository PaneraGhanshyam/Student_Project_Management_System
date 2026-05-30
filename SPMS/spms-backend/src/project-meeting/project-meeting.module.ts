import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectMeetingService } from './project-meeting.service';
import { ProjectMeetingController } from './project-meeting.controller';
import { ProjectMeeting } from './project-meeting.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectMeeting])],
  controllers: [ProjectMeetingController],
  providers: [ProjectMeetingService],
  exports: [ProjectMeetingService],
})
export class ProjectMeetingModule {}
