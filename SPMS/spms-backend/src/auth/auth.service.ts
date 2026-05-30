import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { StaffService } from '../staff/staff.service';
import { StudentService } from '../student/student.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private staffService: StaffService,
    private studentService: StudentService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string, roleType: 'STAFF' | 'STUDENT'): Promise<any> {
    let user: any;
    if (roleType === 'STAFF') {
      user = await this.staffService.findByEmail(email);
    } else {
      user = await this.studentService.findByEmail(email);
    }

    if (user && await bcrypt.compare(pass, user.password_hash)) {
      if (!user.is_active) {
        throw new UnauthorizedException('Account is deactivated. Please contact admin.');
      }
      const { password_hash, ...result } = user;
      return { ...result, type: roleType };
    }
    return null;
  }

  async login(user: any) {
    // If it's a staff, we use staff_role. If student, we just assign role 'STUDENT'
    const payload = { 
      email: user.email, 
      sub: user.staff_id || user.student_id, 
      role: user.staff_role || 'STUDENT',
      name: user.staff_name || user.student_name
    };
    return {
      access_token: this.jwtService.sign(payload),
      user: payload
    };
  }
}
