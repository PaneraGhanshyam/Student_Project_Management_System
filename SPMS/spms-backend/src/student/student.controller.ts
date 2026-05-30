import { Controller, Get, Post, Put, Patch, Delete, Param, Body, UseGuards, Request, BadRequestException } from '@nestjs/common';
import { StudentService } from './student.service';
import { Student } from './student.entity';
import * as bcrypt from 'bcrypt';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Roles('ADMIN')
  @Post()
  async create(@Body() createDto: any) {
    const salt = await bcrypt.genSalt();
    const hash = await bcrypt.hash(createDto.password, salt);
    if (!createDto.enrollment_number) {
      throw new BadRequestException('enrollment_number is required');
    }

    return this.studentService.create({
      student_name: createDto.student_name,
      email: createDto.email,
      phone: createDto.phone,
      enrollment_number: createDto.enrollment_number,
      description: createDto.description,
      password_hash: hash,
      is_active: createDto.is_active !== undefined ? createDto.is_active : true,
    });
  }

  @Roles('ADMIN', 'GUIDE', 'STUDENT')
  @Get()
  async findAll() {
    return this.studentService.findAll();
  }

  // IMPORTANT: 'profile' must come BEFORE ':id' so it's not treated as an id
  @Roles('ADMIN', 'STUDENT', 'GUIDE', 'CONVENER')
  @Get('profile')
  async getProfile(@Request() req: any) {
    return this.studentService.findProfile(req.user.userId);
  }

  @Roles('ADMIN', 'STUDENT')
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.studentService.findOne(+id);
  }

  @Roles('ADMIN', 'STUDENT')
  @Put(':id')
  async update(@Param('id') id: string, @Body() updateDto: any) {
    const updateData: Partial<Student> = {
      student_name: updateDto.student_name,
      email: updateDto.email,
      phone: updateDto.phone,
      enrollment_number: updateDto.enrollment_number,
      description: updateDto.description,
      is_active: updateDto.is_active,
    };
    if (updateDto.password) {
      const salt = await bcrypt.genSalt();
      updateData.password_hash = await bcrypt.hash(updateDto.password, salt);
    }
    return this.studentService.update(+id, updateData);
  }

  // IMPORTANT: ':id/deactivate' must come BEFORE ':id' PATCH so it's matched first
  @Roles('ADMIN')
  @Patch(':id/deactivate')
  async deactivate(@Param('id') id: string) {
    return this.studentService.deactivate(+id);
  }

  @Roles('ADMIN', 'STUDENT')
  @Patch(':id')
  async patch(@Param('id') id: string, @Body() updateDto: any) {
    const updateData: Partial<Student> = {};
    if (updateDto.student_name) updateData.student_name = updateDto.student_name;
    if (updateDto.email) updateData.email = updateDto.email;
    if (updateDto.phone !== undefined) updateData.phone = updateDto.phone;
    if (updateDto.enrollment_number !== undefined) updateData.enrollment_number = updateDto.enrollment_number;
    if (updateDto.description !== undefined) updateData.description = updateDto.description;
    if (updateDto.is_active !== undefined) updateData.is_active = updateDto.is_active;
    if (updateDto.password) {
      const salt = await bcrypt.genSalt();
      updateData.password_hash = await bcrypt.hash(updateDto.password, salt);
    }
    return this.studentService.update(+id, updateData);
  }

  @Roles('ADMIN')
  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.studentService.delete(+id);
  }
}
