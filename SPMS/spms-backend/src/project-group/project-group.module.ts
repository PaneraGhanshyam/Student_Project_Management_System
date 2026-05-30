import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectGroupService } from './project-group.service';
import { ProjectGroupController } from './project-group.controller';
import { ProjectGroup } from './project-group.entity';
import { ProjectGroupMemberModule } from '../project-group-member/project-group-member.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProjectGroup]),
    ProjectGroupMemberModule
  ],
  controllers: [ProjectGroupController],
  providers: [ProjectGroupService],
  exports: [ProjectGroupService],
})
export class ProjectGroupModule {}
