import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectGroupEvaluation } from './project-group-evaluation.entity';
import { ProjectGroupEvaluationService } from './project-group-evaluation.service';
import { ProjectGroupEvaluationController } from './project-group-evaluation.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectGroupEvaluation])],
  providers: [ProjectGroupEvaluationService],
  controllers: [ProjectGroupEvaluationController],
  exports: [ProjectGroupEvaluationService],
})
export class ProjectGroupEvaluationModule {}
