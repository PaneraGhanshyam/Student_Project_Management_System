import { Test, TestingModule } from '@nestjs/testing';
import { ProjectModificationConversationController } from './project-modification-conversation.controller';

describe('ProjectModificationConversationController', () => {
  let controller: ProjectModificationConversationController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectModificationConversationController],
    }).compile();

    controller = module.get<ProjectModificationConversationController>(ProjectModificationConversationController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
