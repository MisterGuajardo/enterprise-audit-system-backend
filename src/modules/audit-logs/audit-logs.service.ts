import { Injectable, MethodNotAllowedException } from '@nestjs/common';
import { DeepPartial, EntityManager } from 'typeorm';
import * as puppeteer from 'puppeteer';
import * as handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';
import { BaseService } from '../base/base.service';
import { AuditLogRepository } from './audit-logs.repository';
import { AuditLog } from './entities/audit-log.entity';
import { ConfigService } from '@nestjs/config/dist/config.service';

@Injectable()
export class AuditLogService extends BaseService<AuditLog> {

  private readonly companyName: string;
  private readonly companyLogo: string | null;
  private readonly adminName: string;

  constructor(private readonly auditLogRepository: AuditLogRepository, private readonly configService: ConfigService,) {
    super(auditLogRepository);
    this.companyName = this.configService.get<string>('app.companyName') || 'Empresa No Configurada';
    this.companyLogo = this.configService.get<string>('app.companyLogoBase64') || null;
    this.adminName = this.configService.get<string>('app.systemAdminName') || 'Administrador Automático';
  }

  async update(id: string, data: DeepPartial<AuditLog>, manager?: EntityManager): Promise<AuditLog> {
    throw new MethodNotAllowedException('Los registros de auditoría son inmutables y no pueden ser actualizados.');
  }

  async remove(id: string, manager?: EntityManager): Promise<void> {
    throw new MethodNotAllowedException('Los registros de auditoría son inmutables y no pueden ser eliminados.');
  }

  async restore(id: string, manager?: EntityManager): Promise<void> {
    throw new MethodNotAllowedException('Operación no permitida en la tabla de auditoría.');
  }

  /**
   * Generates a highly formatted, corporate-grade PDF report of all audit events.
   * Utilizes Handlebars for dynamic HTML templating and Puppeteer for headless PDF rendering.
   *
   * @returns {Promise<Buffer>} A binary buffer containing the generated PDF document.
   * @throws {Error} Throws an exception if the Handlebars template is missing or Puppeteer fails to launch.
   */
  public async generatePdfReport(): Promise<Buffer> {
    const rawLogs = await this.findAll();

    // Map and format logs for the Handlebars template
    const formattedLogs = rawLogs.map((log) => ({
      ...log,
      formattedDate: new Date(log.createdAt).toLocaleString('en-US'),
      hasChanges: log.newValues !== null && log.oldValues !== null,
      action: ['CREATE', 'UPDATE', 'DELETE'].includes(log.action)
        ? log.action
        : 'DEFAULT',
    }));

    const templatePath = path.join(
      process.cwd(),
      'templates',
      'audit-report.hbs',
    );
    const templateHtml = fs.readFileSync(templatePath, 'utf8');

    const template = handlebars.compile(templateHtml);
    const htmlContent = template({
      generationDate: new Date().toUTCString(),
      totalEvents: formattedLogs.length,
      logs: formattedLogs,

      companyName: this.companyName,
      companyLogoBase64: this.companyLogo,
      authorizedBy: this.adminName,
      digitalSignatureBase64: null,
      documentHash: null,
    });

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();

    await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        bottom: '25mm',
        left: '15mm',
        right: '15mm',
      },
      displayHeaderFooter: true,
      headerTemplate: '<span></span>', 
      footerTemplate: `
        <div style="width: 100%; text-align: center; font-size: 8px; font-family: Helvetica, Arial, sans-serif; color: #64748b;">
          Page <span class="pageNumber"></span> of <span class="totalPages"></span>
        </div>
      `,
    });

    await browser.close();

    return Buffer.from(pdfBuffer);
  }
}