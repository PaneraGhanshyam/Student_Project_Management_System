import { Controller, Get } from '@nestjs/common';
import { ProjectTypeService } from './project-type.service';
import { ProjectType } from './project-type.entity';

@Controller('project-type')
export class ProjectTypeController {
  constructor(private readonly projectTypeService: ProjectTypeService) {}

  @Get()
  async findAll(): Promise<ProjectType[]> {
    return this.projectTypeService.findAll();
  }
}
