import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectTypeModule } from './project-type/project-type.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      username: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'SHYAM72@',
      database: process.env.DB_NAME || 'spms',
      autoLoadEntities: true,
      synchronize: false,
    }),
    ProjectTypeModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
