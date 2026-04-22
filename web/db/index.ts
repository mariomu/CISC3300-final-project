import mysql from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import * as schema from './schema';

const globalForMysql = globalThis as unknown as { mysqlPool?: mysql.Pool };

function createPool(): mysql.Pool {
  const url = process.env.DATABASE_URL;
  if (url) {
    return mysql.createPool(url);
  }

  const socket = process.env.DB_SOCKET;
  if (socket) {
    return mysql.createPool({
      socketPath: socket,
      user: process.env.DB_USER,
      password: process.env.DB_PASS ?? '',
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
    });
  }

  return mysql.createPool({
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASS ?? '',
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
  });
}

export function getPool(): mysql.Pool {
  if (!globalForMysql.mysqlPool) {
    globalForMysql.mysqlPool = createPool();
  }
  return globalForMysql.mysqlPool;
}

export function getDb() {
  return drizzle(getPool(), { schema, mode: 'default' });
}
