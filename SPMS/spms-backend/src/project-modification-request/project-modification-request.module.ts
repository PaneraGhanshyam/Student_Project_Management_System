import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectModificationRequestService } from './project-modification-request.service';
import { ProjectModificationRequestController } from './project-modification-request.controller';
import { ProjectModificationRequest } from './project-modification-request.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectModificationRequest])],
  controllers: [ProjectModificationRequestController],
  providers: [ProjectModificationRequestService],
  exports: [ProjectModificationRequestService],
})
export class ProjectModificationRequestModule {}
