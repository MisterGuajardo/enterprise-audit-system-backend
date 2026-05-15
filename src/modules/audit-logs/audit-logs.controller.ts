import { Controller, Get, Param, ParseUUIDPipe, Res } from '@nestjs/common';
import { Response } from 'express';
import { AuditLogService } from './audit-logs.service';
import { AuditLog } from './entities/audit-log.entity';


@Controller('audit-logs')
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Get('report/pdf')
  async generatePdfReport(@Res() res: Response): Promise<void> {
    const pdfBuffer = await this.auditLogService.generatePdfReport();
    
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="official-audit-report.pdf"',
      'Content-Length': pdfBuffer.length,
    });

    res.end(pdfBuffer);
  }

  @Get()
  async findAll(): Promise<AuditLog[]> {
    return this.auditLogService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<AuditLog> {
    return this.auditLogService.findOne(id);
  }
}