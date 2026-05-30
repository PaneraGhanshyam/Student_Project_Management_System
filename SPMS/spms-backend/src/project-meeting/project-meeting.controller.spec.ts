import { Test, TestingModule } from '@nestjs/testing';
import { ProjectMeetingController } from './project-meeting.controller';

describe('ProjectMeetingController', () => {
  let controller: ProjectMeetingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectMeetingController],
    }).compile();

    controller = module.get<ProjectMeetingController>(ProjectMeetingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
