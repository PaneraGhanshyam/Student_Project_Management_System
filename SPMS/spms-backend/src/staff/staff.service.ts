import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Staff } from './staff.entity';

@Injectable()
export class StaffService {
  constructor(
    @InjectRepository(Staff)
    private staffRepository: Repository<Staff>,
  ) {}

  async findByEmail(email: string): Promise<Staff | null> {
    return this.staffRepository.findOne({ where: { email } });
  }

  async findAll(): Promise<Staff[]> {
    return this.staffRepository.find();
  }

  async findOne(id: number): Promise<Staff> {
    const staff = await this.staffRepository.findOne({ where: { staff_id: id } });
    if (!staff) throw new NotFoundException('Staff not found');
    return staff;
  }

  async create(staff: Partial<Staff>): Promise<Staff> {
    const newStaff = this.staffRepository.create(staff);
    return this.staffRepository.save(newStaff);
  }

  async update(id: number, data: Partial<Staff>): Promise<Staff> {
    await this.findOne(id);
    await this.staffRepository.update(id, data);
    return this.findOne(id);
  }

  async deactivate(id: number): Promise<Staff> {
    const staff = await this.findOne(id);
    staff.is_active = false;
    return this.staffRepository.save(staff);
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    await this.staffRepository.delete(id);
  }
}
