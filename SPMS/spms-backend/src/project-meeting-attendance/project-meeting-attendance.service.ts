import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectMeetingAttendance } from './project-meeting-attendance.entity';

interface AttendancePayload {
  studentId?: number;
  student_id?: number;
  isPresent?: boolean | number | string;
  is_present?: boolean | number | string;
  attendanceRemarks?: string;
  attendance_remarks?: string;
}

@Injectable()
export class ProjectMeetingAttendanceService {
  constructor(
    @InjectRepository(ProjectMeetingAttendance)
    private repo: Repository<ProjectMeetingAttendance>,
  ) {}

  private readBoolean(value: boolean | number | string | undefined): boolean {
    return value === true || value === 1 || value === '1' || value === 'true';
  }

  async markAttendance(meetingId: number, attendances: AttendancePayload[]): Promise<ProjectMeetingAttendance[]> {
    const results: ProjectMeetingAttendance[] = [];
    for (const data of attendances) {
      const studentId = Number(data.studentId ?? data.student_id);
      if (!Number.isInteger(studentId)) {
        throw new BadRequestException('student_id is required for attendance');
      }

      const existingRows = await this.repo.find({
        where: { project_meeting_id: meetingId, student_id: studentId },
        order: { project_meeting_attendance_id: 'ASC' },
      });
      const attendance = existingRows[0] ?? this.repo.create({
        project_meeting_id: meetingId,
        student_id: studentId,
      });

      attendance.is_present = this.readBoolean(data.isPresent ?? data.is_present);
      attendance.attendance_remarks = data.attendanceRemarks ?? data.attendance_remarks ?? '';
      results.push(await this.repo.save(attendance));

      if (existingRows.length > 1) {
        await this.repo.remove(existingRows.slice(1));
      }
    }
    return results;
  }

  async findByMeeting(meetingId: number): Promise<ProjectMeetingAttendance[]> {
    return this.repo.find({
      where: { project_meeting_id: meetingId },
      order: { project_meeting_attendance_id: 'DESC' },
    });
  }

  async findByStudent(studentId: number): Promise<ProjectMeetingAttendance[]> {
    return this.repo.find({
      where: { student_id: studentId },
      order: { project_meeting_attendance_id: 'DESC' },
    });
  }
}
