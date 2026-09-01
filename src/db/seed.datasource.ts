import { getDatabaseOptions } from '#app/config/database.options.js';
import 'dotenv/config';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DataSource } from 'typeorm';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const SeedDataSource = new DataSource({
    ...getDatabaseOptions(),
    migrations: [join(__dirname, './seeds/*.{ts,js}')],
    migrationsTableName: 'seed_migrations',
});

export default SeedDataSource;
