import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectGroupEvaluation, EvaluationStatus, Grade } from './project-group-evaluation.entity';

interface EvaluationPayload {
  studentId?: number;
  student_id?: number;
  projectMeetingId?: number;
  project_meeting_id?: number;
  evaluationDate?: string | Date;
  evaluation_date?: string | Date;
  ideaScore?: number | string | null;
  idea_score?: number | string | null;
  implementationScore?: number | string | null;
  implementation_score?: number | string | null;
  codeQualityScore?: number | string | null;
  code_quality_score?: number | string | null;
  documentationScore?: number | string | null;
  documentation_score?: number | string | null;
  presentationScore?: number | string | null;
  presentation_score?: number | string | null;
  evaluationRemarks?: string | null;
  evaluation_remarks?: string | null;
}

@Injectable()
export class ProjectGroupEvaluationService {
  constructor(
    @InjectRepository(ProjectGroupEvaluation)
    private readonly repo: Repository<ProjectGroupEvaluation>,
  ) {}

  private calculateGrade(total: number): Grade {
    if (total >= 450) return Grade.A_PLUS;
    if (total >= 400) return Grade.A;
    if (total >= 350) return Grade.B_PLUS;
    if (total >= 300) return Grade.B;
    if (total >= 250) return Grade.C;
    return Grade.F;
  }

  private readRequiredId(value: unknown, field: string): number {
    const id = Number(value);
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestException(`${field} is required`);
    }
    return id;
  }

  private readScore(value: unknown, current: number | string | null = null): number | null {
    if (value === undefined) return current === null ? null : Number(current);
    if (value === null || value === '') return null;

    const score = Number(value);
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      throw new BadRequestException('Evaluation scores must be between 0 and 100');
    }
    return score;
  }

  private sameScore(left: number | string | null, right: number | null): boolean {
    if (left === null && right === null) return true;
    if (left === null || right === null) return false;
    return Number(left) === Number(right);
  }

  private calculateTotals(evaluation: ProjectGroupEvaluation) {
    const scores = [
      Number(evaluation.idea_score) || 0,
      Number(evaluation.implementation_score) || 0,
      Number(evaluation.code_quality_score) || 0,
      Number(evaluation.documentation_score) || 0,
      Number(evaluation.presentation_score) || 0,
    ];
    evaluation.total_score = scores.reduce((a, b) => a + b, 0);
    evaluation.grade = this.calculateGrade(evaluation.total_score);
  }

  private applyScores(evaluation: ProjectGroupEvaluation, data: EvaluationPayload, projectMeetingId: number, isNew: boolean): boolean {
    const nextIdea = this.readScore(data.ideaScore ?? data.idea_score, evaluation.idea_score);
    const nextImplementation = this.readScore(data.implementationScore ?? data.implementation_score, evaluation.implementation_score);
    const nextCodeQuality = this.readScore(data.codeQualityScore ?? data.code_quality_score, evaluation.code_quality_score);
    const nextDocumentation = this.readScore(data.documentationScore ?? data.documentation_score, evaluation.documentation_score);
    const nextPresentation = this.readScore(data.presentationScore ?? data.presentation_score, evaluation.presentation_score);
    const nextRemarks = data.evaluationRemarks ?? data.evaluation_remarks ?? evaluation.evaluation_remarks ?? '';

    const changed = isNew ||
      !this.sameScore(evaluation.idea_score, nextIdea) ||
      !this.sameScore(evaluation.implementation_score, nextImplementation) ||
      !this.sameScore(evaluation.code_quality_score, nextCodeQuality) ||
      !this.sameScore(evaluation.documentation_score, nextDocumentation) ||
      !this.sameScore(evaluation.presentation_score, nextPresentation) ||
      (evaluation.evaluation_remarks ?? '') !== nextRemarks;

    evaluation.idea_score = nextIdea;
    evaluation.implementation_score = nextImplementation;
    evaluation.code_quality_score = nextCodeQuality;
    evaluation.documentation_score = nextDocumentation;
    evaluation.presentation_score = nextPresentation;
    evaluation.evaluation_remarks = nextRemarks;
    this.calculateTotals(evaluation);

    if (changed) {
      evaluation.project_meeting_id = projectMeetingId;
      evaluation.evaluation_date = new Date(data.evaluationDate ?? data.evaluation_date ?? new Date());
      evaluation.evaluation_status = EvaluationStatus.DRAFT;
      if (!isNew) {
        evaluation.evaluation_round = Number(evaluation.evaluation_round || 0) + 1;
      }
    }

    return changed;
  }

  private async findRowsForStudent(groupId: number, studentId: number) {
    return this.repo.find({
      where: { project_group_id: groupId, student_id: studentId },
      order: { evaluation_round: 'DESC', evaluation_id: 'DESC' },
    });
  }

  async create(groupId: number, guideStaffId: number, data: EvaluationPayload) {
    const studentId = this.readRequiredId(data.studentId ?? data.student_id, 'studentId');
    const projectMeetingId = this.readRequiredId(data.projectMeetingId ?? data.project_meeting_id, 'projectMeetingId');

    const existingRows = await this.findRowsForStudent(groupId, studentId);
    const isNew = existingRows.length === 0;
    const evaluation = existingRows[0] ?? this.repo.create({
      project_group_id: groupId,
      guide_staff_id: guideStaffId,
      student_id: studentId,
      project_meeting_id: projectMeetingId,
      evaluation_round: 1,
      evaluation_date: new Date(),
      evaluation_status: EvaluationStatus.DRAFT,
    });

    evaluation.guide_staff_id = guideStaffId;
    this.applyScores(evaluation, data, projectMeetingId, isNew);
    const saved = await this.repo.save(evaluation);

    if (existingRows.length > 1) {
      await this.repo.remove(existingRows.slice(1));
    }

    return saved;
  }

  async findByGroup(groupId: number) {
    const rows = await this.repo.find({
      where: { project_group_id: groupId },
      order: { student_id: 'ASC', evaluation_round: 'DESC', evaluation_id: 'DESC' },
    });
    const latestByStudent = new Map<number, ProjectGroupEvaluation>();
    for (const row of rows) {
      if (!latestByStudent.has(row.student_id)) {
        latestByStudent.set(row.student_id, row);
      }
    }
    return Array.from(latestByStudent.values());
  }

  async findOne(evalId: number) {
    const ev = await this.repo.findOne({ where: { evaluation_id: evalId } });
    if (!ev) throw new NotFoundException('Evaluation not found');
    return ev;
  }

  async findLatest(groupId: number) {
    return this.findByGroup(groupId);
  }

  async update(evalId: number, guideStaffId: number, data: EvaluationPayload) {
    const ev = await this.findOne(evalId);
    const projectMeetingId = Number(data.projectMeetingId ?? data.project_meeting_id ?? ev.project_meeting_id);

    ev.guide_staff_id = guideStaffId;
    this.applyScores(ev, data, projectMeetingId, false);

    return this.repo.save(ev);
  }

  async submit(evalId: number, guideStaffId: number) {
    const ev = await this.findOne(evalId);
    if (ev.guide_staff_id !== guideStaffId) throw new ForbiddenException('Not your evaluation');
    if (ev.evaluation_status !== EvaluationStatus.DRAFT) throw new BadRequestException('Can only submit DRAFT');
    ev.evaluation_status = EvaluationStatus.SUBMITTED;
    return this.repo.save(ev);
  }

  async accept(evalId: number) {
    const ev = await this.findOne(evalId);
    if (ev.evaluation_status !== EvaluationStatus.SUBMITTED) throw new BadRequestException('Can only accept SUBMITTED');
    ev.evaluation_status = EvaluationStatus.ACCEPTED;
    return this.repo.save(ev);
  }

  async findAllForReport() {
    const rows = await this.repo.find({ order: { project_group_id: 'ASC', student_id: 'ASC', evaluation_round: 'DESC', evaluation_id: 'DESC' } });
    const latestByStudent = new Map<string, ProjectGroupEvaluation>();
    for (const row of rows) {
      const key = `${row.project_group_id}:${row.student_id}`;
      if (!latestByStudent.has(key)) {
        latestByStudent.set(key, row);
      }
    }
    return Array.from(latestByStudent.values());
  }
}
