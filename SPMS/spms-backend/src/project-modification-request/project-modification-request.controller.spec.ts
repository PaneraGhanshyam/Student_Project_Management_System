import { Test, TestingModule } from '@nestjs/testing';
import { ProjectModificationRequestController } from './project-modification-request.controller';

describe('ProjectModificationRequestController', () => {
  let controller: ProjectModificationRequestController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectModificationRequestController],
    }).compile();

    controller = module.get<ProjectModificationRequestController>(ProjectModificationRequestController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
