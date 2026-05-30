import { Controller, Get, Post, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ProjectModificationConversationService } from './project-modification-conversation.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { SenderType } from './project-modification-conversation.entity';

@Controller('modification-requests/:id/messages')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectModificationConversationController {
  constructor(private readonly service: ProjectModificationConversationService) {}

  @Roles('GUIDE', 'EXPERT', 'STUDENT')
  @Post()
  create(@Param('id') id: string, @Body('message') message: string, @Request() req: any) {
    const senderType = req.user.role === 'STUDENT' ? SenderType.STUDENT : SenderType.STAFF;
    return this.service.create(+id, {
      sender_type: senderType,
      sender_id: req.user.sub,
      message,
    });
  }

  @Roles('ADMIN', 'GUIDE', 'CONVENER', 'EXPERT', 'STUDENT')
  @Get()
  findByRequest(@Param('id') id: string) {
    return this.service.findByRequest(+id);
  }
}
