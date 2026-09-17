import { resolve } from 'node:path';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';

const serverRoot = resolve(__dirname, '../../..');

config({ path: resolve(serverRoot, '.env.local') });
config({ path: resolve(serverRoot, '.env') });

function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

export default new DataSource({
  type: 'postgres',
  host: requireEnv('DB_HOST'),
  port: Number(requireEnv('DB_PORT')),
  username: requireEnv('DB_USERNAME'),
  password: requireEnv('DB_PASSWORD'),
  database: requireEnv('DB_DATABASE'),

  entities: [resolve(__dirname, '../../**/*.entity.{ts,js}')],
  migrations: [resolve(__dirname, 'migrations/*.{ts,js}')],

  synchronize: false,
});
