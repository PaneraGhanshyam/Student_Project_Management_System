import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectGroupMemberService } from './project-group-member.service';
import { ProjectGroupMemberController } from './project-group-member.controller';
import { ProjectGroupMember } from './project-group-member.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectGroupMember])],
  controllers: [ProjectGroupMemberController],
  providers: [ProjectGroupMemberService],
  exports: [ProjectGroupMemberService],
})
export class ProjectGroupMemberModule {}
