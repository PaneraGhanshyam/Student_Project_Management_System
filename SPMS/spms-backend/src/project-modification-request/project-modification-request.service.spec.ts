import { Test, TestingModule } from '@nestjs/testing';
import { ProjectModificationRequestService } from './project-modification-request.service';

describe('ProjectModificationRequestService', () => {
  let service: ProjectModificationRequestService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProjectModificationRequestService],
    }).compile();

    service = module.get<ProjectModificationRequestService>(ProjectModificationRequestService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
