import { getDatabaseOptions } from '#app/config/database.options.js';
import 'dotenv/config'; // we need to load .env since this file is used by typeorm independent from Nest App
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DataSource } from 'typeorm';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const AppDataSource = new DataSource({
    ...getDatabaseOptions(),
    entities: [join(__dirname, '../../dist/**/*.entity.js')], // In Migrations imports resolves to dist at runtime
    migrations: [join(__dirname, './migrations/*.{js,ts}')],
    migrationsRun: false,
    migrationsTableName: 'migrations',
});

export default AppDataSource;
