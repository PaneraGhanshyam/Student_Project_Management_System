import { Controller, Get, Post, Put, Patch, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { StaffService } from './staff.service';
import { Staff } from './staff.entity';
import * as bcrypt from 'bcrypt';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('staff')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Roles('ADMIN')
  @Post()
  async create(@Body() createStaffDto: any) {
    const salt = await bcrypt.genSalt();
    const hash = await bcrypt.hash(createStaffDto.password, salt);
    
    return this.staffService.create({
      staff_name: createStaffDto.staff_name,
      email: createStaffDto.email,
      phone: createStaffDto.phone,
      description: createStaffDto.description,
      password_hash: hash,
      staff_role: createStaffDto.staff_role,
      is_active: createStaffDto.is_active !== undefined ? createStaffDto.is_active : true,
    });
  }

  @Roles('ADMIN', 'GUIDE')
  @Get()
  async findAll() {
    return this.staffService.findAll();
  }

  // IMPORTANT: 'profile' must come BEFORE ':id' so it's not treated as an id
  @Roles('ADMIN', 'GUIDE')
  @Get('profile')
  async getProfile(@Request() req: any) {
    return this.staffService.findOne(req.user.userId);
  }

  @Roles('ADMIN')
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.staffService.findOne(+id);
  }

  @Roles('ADMIN')
  @Put(':id')
  async update(@Param('id') id: string, @Body() updateDto: any) {
    const updateData: Partial<Staff> = {
      staff_name: updateDto.staff_name,
      email: updateDto.email,
      phone: updateDto.phone,
      description: updateDto.description,
      staff_role: updateDto.staff_role,
      is_active: updateDto.is_active,
    };
    if (updateDto.password) {
      const salt = await bcrypt.genSalt();
      updateData.password_hash = await bcrypt.hash(updateDto.password, salt);
    }
    return this.staffService.update(+id, updateData);
  }

  // IMPORTANT: ':id/deactivate' must come BEFORE ':id' PATCH so it's matched first
  @Roles('ADMIN')
  @Patch(':id/deactivate')
  async deactivate(@Param('id') id: string) {
    return this.staffService.deactivate(+id);
  }

  @Roles('ADMIN', 'GUIDE', 'CONVENER', 'EXPERT')
  @Patch(':id')
  async patch(@Param('id') id: string, @Body() updateDto: any) {
    const updateData: Partial<Staff> = {};
    if (updateDto.staff_name) updateData.staff_name = updateDto.staff_name;
    if (updateDto.email) updateData.email = updateDto.email;
    if (updateDto.phone !== undefined) updateData.phone = updateDto.phone;
    if (updateDto.description !== undefined) updateData.description = updateDto.description;
    if (updateDto.staff_role) updateData.staff_role = updateDto.staff_role;
    if (updateDto.is_active !== undefined) updateData.is_active = updateDto.is_active;
    if (updateDto.password) {
      const salt = await bcrypt.genSalt();
      updateData.password_hash = await bcrypt.hash(updateDto.password, salt);
    }
    return this.staffService.update(+id, updateData);
  }

  @Roles('ADMIN')
  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.staffService.delete(+id);
  }
}
