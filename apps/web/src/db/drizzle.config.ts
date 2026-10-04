import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });
dotenv.config({ path: path.join(process.cwd(), ".env") });

const sqlHost = process.env.SQL_HOST;
const sqlDbName = process.env.SQL_DB_NAME;
const user = process.env.SQL_ADMIN_USER || process.env.SQL_USER;
const password = process.env.SQL_ADMIN_PASSWORD || process.env.SQL_PASSWORD;

function getDbCredentials() {
  const dbUrl = process.env.DATABASE_URL;
  if (dbUrl && dbUrl.trim() !== '') {
    try {
      const parsed = new URL(dbUrl);
      const isSsl =
        dbUrl.includes('rds.amazonaws.com') ||
        dbUrl.includes('sslmode=') ||
        process.env.NODE_ENV === 'production';

      return {
        host: parsed.hostname,
        port: parsed.port ? Number(parsed.port) : 5432,
        user: decodeURIComponent(parsed.username),
        password: decodeURIComponent(parsed.password),
        database: parsed.pathname.replace(/^\//, '') || 'postgres',
        ssl: isSsl ? { rejectUnauthorized: false } : false,
      };
    } catch {
      return { url: dbUrl };
    }
  }

  if (sqlHost && user && password && sqlDbName) {
    const isSsl =
      process.env.SQL_SSL === 'true' ||
      sqlHost.includes('rds.amazonaws.com') ||
      process.env.NODE_ENV === 'production';

    return {
      host: sqlHost,
      port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : 5432,
      user,
      password,
      database: sqlDbName,
      ssl: isSsl ? { rejectUnauthorized: false } : false,
    };
  }

  return {
    url: "postgresql://postgres:password@localhost:5432/sereia_news",
  };
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  schemaFilter: ["public"],
  dbCredentials: getDbCredentials(),
  verbose: true,
});
