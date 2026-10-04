import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool, PoolConfig } from 'pg';
import path from 'path';
import * as dotenv from 'dotenv';
import { parse as parseConnectionString } from 'pg-connection-string';

// Load environment configuration
dotenv.config({ path: path.join(process.cwd(), '.env.local') });
dotenv.config({ path: path.join(process.cwd(), '.env') });

export interface DatabaseConnectionConfig {
  host: string;
  port: number;
  user?: string;
  password?: string;
  database: string;
  ssl: { rejectUnauthorized: boolean };
}

export function parseDatabaseConfig(): DatabaseConnectionConfig | null {
  // 1. If explicit SQL_* environment variables are provided
  if (process.env.SQL_HOST && process.env.SQL_USER && process.env.SQL_PASSWORD && process.env.SQL_DB_NAME) {
    return {
      host: process.env.SQL_HOST,
      port: process.env.SQL_PORT ? parseInt(process.env.SQL_PORT, 10) : 5432,
      user: process.env.SQL_ADMIN_USER || process.env.SQL_USER,
      password: process.env.SQL_ADMIN_PASSWORD || process.env.SQL_PASSWORD,
      database: process.env.SQL_DB_NAME,
      ssl: { rejectUnauthorized: false },
    };
  }

  // 2. If DATABASE_URL is provided
  const dbUrl = process.env.DATABASE_URL?.trim();
  if (dbUrl) {
    try {
      // Primary: Node standard URL parser
      const parsed = new URL(dbUrl);
      return {
        host: parsed.hostname,
        port: parsed.port ? parseInt(parsed.port, 10) : 5432,
        user: decodeURIComponent(parsed.username),
        password: decodeURIComponent(parsed.password),
        database: parsed.pathname ? parsed.pathname.replace(/^\//, '') : 'postgres',
        ssl: { rejectUnauthorized: false },
      };
    } catch {
      // Fallback: pg-connection-string parser
      const parsed = parseConnectionString(dbUrl);
      return {
        host: parsed.host || 'localhost',
        port: parsed.port ? parseInt(parsed.port, 10) : 5432,
        user: parsed.user,
        password: parsed.password,
        database: parsed.database || 'postgres',
        ssl: { rejectUnauthorized: false },
      };
    }
  }

  return null;
}

export async function runMigrations() {
  const dbConfig = parseDatabaseConfig();
  if (!dbConfig) {
    console.error('❌ Cannot run migrations: DATABASE_URL is not set.');
    console.error('Please configure DATABASE_URL in .env.local or your environment variables.');
    console.error('Format: postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require');
    process.exit(1);
  }

  // Safe logging: host, port, database, user (never prints password)
  console.log(`📡 Connecting to PostgreSQL at ${dbConfig.host}:${dbConfig.port}/${dbConfig.database} (User: ${dbConfig.user || 'default'})`);
  console.log('🔒 SSL mode: Enabled with { rejectUnauthorized: false } (isolated from connection string override)');

  // IMPORTANT: Do NOT include `connectionString` in the pool configuration.
  // When connectionString is provided, pg's ConnectionParameters overrides config.ssl
  // with an empty object if the URL contains ?sslmode=require, causing SELF_SIGNED_CERT_IN_CHAIN.
  const poolConfig: PoolConfig = {
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.database,
    ssl: { rejectUnauthorized: false },
    max: 1,
    connectionTimeoutMillis: 15000,
  };

  const pool = new Pool(poolConfig);

  try {
    // 1. Connection check
    const client = await pool.connect();
    const testResult = await client.query(`
      SELECT 
        version() AS pg_version,
        current_database() AS current_database,
        current_user AS current_user
    `);
    const info = testResult.rows[0];
    console.log('✅ PostgreSQL connection verified:');
    console.log(`   Database: ${info.current_database}`);
    console.log(`   User:     ${info.current_user}`);
    console.log(`   Server:   ${info.pg_version?.split(' on ')[0]}`);
    client.release();

    // 2. Run Drizzle migration
    const drizzleDb = drizzle(pool);
    const migrationsFolder = path.join(process.cwd(), 'drizzle');
    console.log(`🚀 Applying Drizzle migrations from "${migrationsFolder}"...`);

    await migrate(drizzleDb, { migrationsFolder });
    console.log('🎉 Migrations successfully executed and recorded in "drizzle"."__drizzle_migrations"!');

    // 3. Verify created application tables in public schema
    const checkClient = await pool.connect();
    const tablesResult = await checkClient.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
      ORDER BY table_name ASC;
    `);

    // 4. Verify Drizzle migration history
    const historyResult = await checkClient.query(`
      SELECT id, hash, created_at 
      FROM "drizzle"."__drizzle_migrations" 
      ORDER BY created_at DESC;
    `);
    checkClient.release();

    const createdTables = tablesResult.rows.map((r) => r.table_name);
    console.log(`📋 Verified ${createdTables.length} application tables in public schema:`);
    createdTables.forEach((t) => console.log(`   - ${t}`));

    console.log('📜 Verified Drizzle migration history:');
    historyResult.rows.forEach((h) => {
      console.log(`   - Migration #${h.id}: applied at ${new Date(Number(h.created_at)).toISOString()} (hash: ${h.hash.substring(0, 12)}...)`);
    });

  } catch (error: any) {
    console.error('❌ Database migration error:');
    console.error(error?.message || error);
    if (error?.code) {
      console.error(`Error Code: ${error.code}`);
    }
    if (error?.detail) {
      console.error(`Detail: ${error.detail}`);
    }
    if (error?.hint) {
      console.error(`Hint: ${error.hint}`);
    }
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Execute when invoked directly from CLI
const isDirectExecution =
  process.argv[1]?.endsWith('migrate.ts') ||
  process.argv[1]?.endsWith('migrate.js') ||
  process.argv[1]?.endsWith('migrate');

if (isDirectExecution) {
  runMigrations();
}
