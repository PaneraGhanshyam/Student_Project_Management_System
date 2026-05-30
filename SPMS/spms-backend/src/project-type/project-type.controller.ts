import { Controller, Get, Post, Put, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ProjectTypeService } from './project-type.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('project-types')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectTypeController {
  constructor(private readonly service: ProjectTypeService) {}

  @Roles('ADMIN')
  @Post()
  create(@Body() data: any) {
    return this.service.create({
      project_type_name: data.project_type_name || data.projectTypeName,
      description: data.description,
      is_active: data.is_active !== undefined ? data.is_active : true,
    });
  }

  @Roles('ADMIN', 'STUDENT', 'GUIDE', 'CONVENER', 'EXPERT', 'STAFF')
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Roles('ADMIN', 'GUIDE', 'CONVENER', 'EXPERT')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
  }

  @Roles('ADMIN')
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.service.update(+id, {
      project_type_name: data.project_type_name || data.projectTypeName,
      description: data.description,
      is_active: data.is_active,
    });
  }

  @Roles('ADMIN')
  @Patch(':id')
  patch(@Param('id') id: string, @Body() data: any) {
    return this.service.update(+id, {
      project_type_name: data.project_type_name || data.projectTypeName,
      description: data.description,
      is_active: data.is_active,
    });
  }

  @Roles('ADMIN')
  @Patch(':id/deactivate')
  deactivate(@Param('id') id: string) {
    return this.service.deactivate(+id);
  }

  @Roles('ADMIN')
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.service.delete(+id);
  }
}
