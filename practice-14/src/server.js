import { createApp } from './app.js';
import { readConfig } from './config.js';
import { createPool } from './db.js';
import { createPostgresStore } from './store.js';
import { createLogger } from './logger.js';
import { createShutdown } from './lifecycle.js';
import { once } from 'node:events';

let pool;
let log = createLogger();
try {
  const config = readConfig();
  log = createLogger({ level: config.level });
  pool = createPool(config.connectionString, log);
  const store = createPostgresStore(pool);
  await store.ping();
  const server = createApp({ ...config, store, log }).listen(config.port, config.host);
  await once(server, 'listening');
  log('info', 'listening', { port: config.port, version: config.version });
  const shutdown = createShutdown({ server, pool, log });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () =>
      shutdown(signal).catch(() => {
        log('error', 'shutdown_failed');
        process.exit(1);
      }),
    );
  }
} catch (error) {
  log('error', 'startup_failed', { code: error.code });
  await pool?.end();
  process.exitCode = 1;
}
