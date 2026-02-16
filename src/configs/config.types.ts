import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as Joi from 'joi';
// import { AuthConfig } from './auth.config';

export interface ConfigTypes {
  database: TypeOrmModuleOptions;
  // auth: AuthConfig;
}

export const configSchema = Joi.object({
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().required(),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),
  DB_SYNCHRONIZE: Joi.boolean().required(),
});
