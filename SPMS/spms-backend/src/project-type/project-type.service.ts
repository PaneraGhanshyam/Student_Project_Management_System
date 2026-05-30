import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectType } from './project-type.entity';

@Injectable()
export class ProjectTypeService {
  constructor(
    @InjectRepository(ProjectType)
    private repo: Repository<ProjectType>,
  ) {}

  async create(data: Partial<ProjectType>): Promise<ProjectType> {
    const pt = this.repo.create(data);
    return this.repo.save(pt);
  }

  async findAll(): Promise<ProjectType[]> {
    return this.repo.find();
  }

  async findOne(id: number): Promise<ProjectType> {
    const pt = await this.repo.findOne({ where: { project_type_id: id } });
    if (!pt) throw new NotFoundException('Project Type not found');
    return pt;
  }

  async update(id: number, data: Partial<ProjectType>): Promise<ProjectType> {
    await this.findOne(id);
    await this.repo.update(id, data);
    return this.findOne(id);
  }

  async deactivate(id: number): Promise<ProjectType> {
    const pt = await this.findOne(id);
    pt.is_active = false;
    return this.repo.save(pt);
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    await this.repo.delete(id);
  }
}
