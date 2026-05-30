import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectModificationConversationService } from './project-modification-conversation.service';
import { ProjectModificationConversationController } from './project-modification-conversation.controller';
import { ProjectModificationConversation } from './project-modification-conversation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectModificationConversation])],
  controllers: [ProjectModificationConversationController],
  providers: [ProjectModificationConversationService],
  exports: [ProjectModificationConversationService],
})
export class ProjectModificationConversationModule {}
