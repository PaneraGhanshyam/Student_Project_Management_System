import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectTypeModule } from './project-type/project-type.module';
import { StaffModule } from './staff/staff.module';
import { StudentModule } from './student/student.module';
import { ProjectGroupModule } from './project-group/project-group.module';
import { ProjectGroupMemberModule } from './project-group-member/project-group-member.module';
import { ProjectMeetingModule } from './project-meeting/project-meeting.module';
import { ProjectMeetingAttendanceModule } from './project-meeting-attendance/project-meeting-attendance.module';
import { ProjectModificationRequestModule } from './project-modification-request/project-modification-request.module';
import { ProjectModificationConversationModule } from './project-modification-conversation/project-modification-conversation.module';
import { ProjectGroupEvaluationModule } from './project-group-evaluation/project-group-evaluation.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: true,
      }),
      inject: [ConfigService],
    }),
    ProjectTypeModule,
    StaffModule,
    StudentModule,
    ProjectGroupModule,
    ProjectGroupMemberModule,
    ProjectMeetingModule,
    ProjectMeetingAttendanceModule,
    ProjectModificationRequestModule,
    ProjectModificationConversationModule,
    ProjectGroupEvaluationModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
