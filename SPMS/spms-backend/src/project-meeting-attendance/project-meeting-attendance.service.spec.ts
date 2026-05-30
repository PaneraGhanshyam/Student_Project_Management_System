import { Test, TestingModule } from '@nestjs/testing';
import { ProjectMeetingAttendanceService } from './project-meeting-attendance.service';

describe('ProjectMeetingAttendanceService', () => {
  let service: ProjectMeetingAttendanceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProjectMeetingAttendanceService],
    }).compile();

    service = module.get<ProjectMeetingAttendanceService>(ProjectMeetingAttendanceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
