import { Pool } from 'pg';

export function createPool(connectionString, log = () => {}) {
  const pool = new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 3000,
    idleTimeoutMillis: 10000,
    allowExitOnIdle: true,
  });
  pool.on('error', (error) => log('error', 'pool_error', { code: error.code }));
  return pool;
}
