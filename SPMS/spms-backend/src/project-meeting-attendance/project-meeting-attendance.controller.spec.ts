import { Test, TestingModule } from '@nestjs/testing';
import { ProjectMeetingAttendanceController } from './project-meeting-attendance.controller';

describe('ProjectMeetingAttendanceController', () => {
  let controller: ProjectMeetingAttendanceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectMeetingAttendanceController],
    }).compile();

    controller = module.get<ProjectMeetingAttendanceController>(ProjectMeetingAttendanceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
