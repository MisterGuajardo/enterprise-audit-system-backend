import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { AuditLog } from './entities/audit-log.entity';
import { AuditLogWorker } from './workers/audit-log.worker';
import { AuditLogController } from './audit-logs.controller';
import { AuditLogRepository } from './audit-logs.repository';
import { AuditLogService } from './audit-logs.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forFeature([AuditLog]),
    BullModule.registerQueue({
      name: 'audit_logs',
    }),
    ConfigModule,
  ],
  controllers: [AuditLogController],
  providers: [AuditLogRepository, AuditLogService, AuditLogWorker],
  exports: [AuditLogService],
})
export class AuditLogsModule {}