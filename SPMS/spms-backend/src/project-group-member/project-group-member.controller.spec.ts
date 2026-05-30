import { Test, TestingModule } from '@nestjs/testing';
import { ProjectGroupMemberController } from './project-group-member.controller';

describe('ProjectGroupMemberController', () => {
  let controller: ProjectGroupMemberController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectGroupMemberController],
    }).compile();

    controller = module.get<ProjectGroupMemberController>(ProjectGroupMemberController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
