import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { CreateAuditLogDto } from '../dto/create-audit-log.dto';
import { AuditLogService } from '../audit-logs.service';

@Processor('audit_logs')
export class AuditLogWorker extends WorkerHost {
  private readonly logger = new Logger(AuditLogWorker.name);

  constructor(private readonly auditLogService: AuditLogService) {
    super();
  }

  async process(job: Job<CreateAuditLogDto, any, string>): Promise<any> {
    this.logger.log(`📥 Nuevo evento detectado (Job ID: ${job.id})`);
    this.logger.log(
      `Acción: ${job.data.action} | Entidad: ${job.data.entityName}`,
    );

    try {
      await this.auditLogService.create(job.data);

      this.logger.log(`✅ Evento guardado con éxito en SQL Server (audit_db)`);
    } catch (error: any) {
      console.error('\n--- DETALLE CRUDO DEL ERROR DE SQL SERVER ---');
      console.error(error);
      console.error('---------------------------------------------\n');

      this.logger.error(
        `❌ Error al guardar el evento ${job.id}:`,
        error.message,
      );
      throw error;
    }
  }
}