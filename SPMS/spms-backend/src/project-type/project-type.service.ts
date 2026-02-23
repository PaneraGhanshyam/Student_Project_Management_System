import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProjectType } from './project-type.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProjectTypeService {
  constructor(
    @InjectRepository(ProjectType)
    private readonly projectTypeRepository: Repository<ProjectType>,
  ) {}

  async findAll(): Promise<ProjectType[]> {
    return this.projectTypeRepository.find({
      where: { is_active: true },
      order: { project_type_name: 'ASC' },
    });
  }
}
