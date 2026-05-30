import { Test, TestingModule } from '@nestjs/testing';
import { ProjectMeetingService } from './project-meeting.service';

describe('ProjectMeetingService', () => {
  let service: ProjectMeetingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProjectMeetingService],
    }).compile();

    service = module.get<ProjectMeetingService>(ProjectMeetingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
