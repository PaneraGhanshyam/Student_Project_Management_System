import { Test, TestingModule } from '@nestjs/testing';
import { ProjectGroupMemberService } from './project-group-member.service';

describe('ProjectGroupMemberService', () => {
  let service: ProjectGroupMemberService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProjectGroupMemberService],
    }).compile();

    service = module.get<ProjectGroupMemberService>(ProjectGroupMemberService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
