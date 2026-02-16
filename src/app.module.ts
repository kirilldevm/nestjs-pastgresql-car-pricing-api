import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { configSchema, ConfigTypes } from './configs/config.types';
import { databaseConfig } from './configs/database.config';
import { Report } from './reports/report.entity';
import { ReportsModule } from './reports/reports.module';
import { User } from './users/user.entity';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    // TypeOrmModule.forRoot({ ...databaseConfig, entities: [] }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService<ConfigTypes>) => ({
        ...((configService.get('database') as TypeOrmModuleOptions) ?? {}),
        entities: [User, Report],
      }),
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
      validationSchema: configSchema,
      validationOptions: {
        abortEarly: true,
        // allowUnknown: false,
      },
    }),
    ReportsModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
