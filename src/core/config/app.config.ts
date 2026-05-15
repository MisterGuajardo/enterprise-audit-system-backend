import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  environment: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  apiPrefix: process.env.API_PREFIX || 'api/v1',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  companyName: process.env.COMPANY_NAME,
  companyLogoBase64: process.env.COMPANY_LOGO_BASE64,
  systemAdminName: process.env.SYSTEM_ADMIN_NAME,
}));