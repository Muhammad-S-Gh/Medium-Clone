import { registerAs } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { getDatabaseOptions } from '#app/config/database.options.js';

export default registerAs('database', (): TypeOrmModuleOptions => ({
    ...getDatabaseOptions(),
    autoLoadEntities: true,
}));
