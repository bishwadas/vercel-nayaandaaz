import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env.local') });
dotenv.config({ path: path.join(process.cwd(), '.env') });

export function getDatabaseUrl(): string | null {
  if (
    process.env.SQL_HOST &&
    process.env.SQL_USER &&
    process.env.SQL_PASSWORD &&
    process.env.SQL_DB_NAME
  ) {
    const user = process.env.SQL_USER;
    const password = encodeURIComponent(process.env.SQL_PASSWORD);
    const host = encodeURIComponent(process.env.SQL_HOST);
    const dbName = process.env.SQL_DB_NAME;

    return `postgresql://${user}:${password}@/${dbName}?host=${host}`;
  }

  if (
    process.env.DATABASE_URL &&
    typeof process.env.DATABASE_URL === 'string' &&
    process.env.DATABASE_URL.trim() !== ''
  ) {
    return process.env.DATABASE_URL.trim();
  }

  return null;
}

export function isDatabaseConfigured(): boolean {
  return getDatabaseUrl() !== null;
}

declare global {
  var _postgresPool: Pool | undefined;
}

// Chainable mock for Drizzle query builder when DB is not configured
const createChainableMock = (resolvedValue: any = []) => {
  const handler: ProxyHandler<any> = {
    get(_target, prop) {
      if (prop === 'then') {
        return (resolve: any) =>
          Promise.resolve(resolvedValue).then(resolve);
      }

      if (prop === 'catch') {
        return (reject: any) =>
          Promise.resolve(resolvedValue).catch(reject);
      }

      return (..._args: any[]) =>
        new Proxy(() => {}, handler);
    },

    apply(_target, _thisArg, _argArray) {
      return new Proxy(() => {}, handler);
    },
  };

  return new Proxy(() => {}, handler);
};

const mockQueryTable = {
  findMany: async () => [],
  findFirst: async () => null,
  findUnique: async () => null,
  create: async (d: any) => d?.data ?? {},
  update: async (d: any) => d?.data ?? {},
  delete: async () => ({}),
};

const mockQueryProxy = new Proxy(
  {},
  {
    get: () => mockQueryTable,
  }
);

export const mockDb = new Proxy(
  {},
  {
    get: (_target, prop) => {
      if (prop === 'query') return mockQueryProxy;

      if (prop === 'transaction') {
        return async (cb: any) => cb(mockDb);
      }

      return (..._args: any[]) =>
        createChainableMock([]);
    },
  }
) as ReturnType<typeof drizzle<typeof schema>>;

export const createPool = () => {
  if (!global._postgresPool) {
    const dbUrl = getDatabaseUrl();

    if (dbUrl) {
      const isRemoteOrSsl =
        dbUrl.includes('rds.amazonaws.com') ||
        dbUrl.includes('sslmode=') ||
        process.env.NODE_ENV === 'production';

      // SQL_* environment variables
      if (
        process.env.SQL_HOST &&
        process.env.SQL_USER &&
        process.env.SQL_PASSWORD &&
        process.env.SQL_DB_NAME
      ) {
        const isHostSsl =
          process.env.SQL_SSL === 'true' ||
          process.env.SQL_HOST.includes('rds.amazonaws.com') ||
          process.env.NODE_ENV === 'production';

        global._postgresPool = new Pool({
          host: process.env.SQL_HOST,
          user: process.env.SQL_USER,
          password: process.env.SQL_PASSWORD,
          database: process.env.SQL_DB_NAME,
          port: process.env.SQL_PORT
            ? Number(process.env.SQL_PORT)
            : 5432,
          ssl: isHostSsl
            ? { rejectUnauthorized: false }
            : undefined,
          max: 15,
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 10000,
        });
      } else {
        // DATABASE_URL path
        // Do NOT pass connectionString directly because
        // ?sslmode=require can override the explicit pg SSL config.
        let host = 'localhost';
        let port = 5432;
        let user: string | undefined;
        let password: string | undefined;
        let database = 'postgres';

        try {
          const parsed = new URL(dbUrl);

          host = parsed.hostname;
          port = parsed.port
            ? parseInt(parsed.port, 10)
            : 5432;

          user = decodeURIComponent(parsed.username);
          password = decodeURIComponent(parsed.password);

          database = parsed.pathname
            ? parsed.pathname.replace(/^\/+/, '')
            : 'postgres';
        } catch {
          console.warn(
            '[PostgreSQL] Could not parse DATABASE_URL.'
          );
        }

        global._postgresPool = new Pool({
          host,
          port,
          user,
          password,
          database,
          ssl: isRemoteOrSsl
            ? { rejectUnauthorized: false }
            : undefined,
          max: 15,
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 10000,
        });
      }

      global._postgresPool.on('error', (err) => {
        console.warn(
          '[PostgreSQL Pool Warning]',
          err.message
        );
      });
    }
  }

  return global._postgresPool;
};

let _dbInstance: ReturnType<typeof drizzle<typeof schema>> | null =
  null;

export function getDb() {
  if (!isDatabaseConfigured()) {
    return mockDb;
  }

  if (!_dbInstance) {
    const pool = createPool();

    if (!pool) {
      return mockDb;
    }

    _dbInstance = drizzle(pool, { schema });
  }

  return _dbInstance;
}

export const db = new Proxy(
  {} as ReturnType<typeof drizzle<typeof schema>>,
  {
    get(_target, prop, receiver) {
      const actualDb = getDb();
      const value = Reflect.get(
        actualDb as any,
        prop,
        receiver
      );

      if (typeof value === 'function') {
        return value.bind(actualDb);
      }

      return value;
    },
  }
);

export default db;