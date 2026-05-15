import * as Joi from 'joi';

export const validationSchema = Joi.object({
  // App validation
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  API_PREFIX: Joi.string().default('api/v1'),
  CORS_ORIGIN: Joi.string().default('*'),

  // Database validation
  DB_TYPE: Joi.string().required(), 
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().required(),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_DATABASE: Joi.string().required(),
  DB_SYNCHRONIZE: Joi.boolean().default(false),

  // Redis validation
  REDIS_HOST: Joi.string().required(),
  REDIS_PORT: Joi.number().required(),

  // Company info validation
  COMPANY_NAME: Joi.string().default('Boilerplate Standard Corp'),
  COMPANY_LOGO_BASE64: Joi.string().allow('').optional(),
  SYSTEM_ADMIN_NAME: Joi.string().default('System Administrator'),
});