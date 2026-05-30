import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from './student.entity';

@Injectable()
export class StudentService {
  constructor(
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
  ) {}

  async findByEmail(email: string): Promise<Student | null> {
    return this.studentRepository.findOne({ where: { email } });
  }

  async findAll(): Promise<Student[]> {
    return this.studentRepository.find();
  }

  async findOne(id: number): Promise<Student> {
    const student = await this.studentRepository.findOne({ where: { student_id: id } });
    if (!student) throw new NotFoundException('Student not found');
    return student;
  }

  async findProfile(id: number): Promise<any> {
    try {
      const numericId = Number(id);
      const student = await this.findOne(numericId);
      const member = await this.studentRepository.manager.query(
        `SELECT project_group_id FROM project_group_member WHERE student_id = ?`, [numericId]
      );
      const result = JSON.parse(JSON.stringify(student));
      if (member && member.length > 0) {
        result.project_groups = member.map((m: any) => m.project_group_id);
      } else {
        result.project_groups = [];
      }
      return result;
    } catch (e: any) {
      return { error: e.message, stack: e.stack };
    }
  }

  async create(student: Partial<Student>): Promise<Student> {
    const newStudent = this.studentRepository.create(student);
    return this.studentRepository.save(newStudent);
  }

  async update(id: number, data: Partial<Student>): Promise<Student> {
    await this.findOne(id);
    await this.studentRepository.update(id, data);
    return this.findOne(id);
  }

  async deactivate(id: number): Promise<Student> {
    const student = await this.findOne(id);
    student.is_active = false;
    return this.studentRepository.save(student);
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    await this.studentRepository.delete(id);
  }
}
