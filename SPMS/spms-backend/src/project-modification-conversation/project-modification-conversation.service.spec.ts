import { Test, TestingModule } from '@nestjs/testing';
import { ProjectModificationConversationService } from './project-modification-conversation.service';

describe('ProjectModificationConversationService', () => {
  let service: ProjectModificationConversationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProjectModificationConversationService],
    }).compile();

    service = module.get<ProjectModificationConversationService>(ProjectModificationConversationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
