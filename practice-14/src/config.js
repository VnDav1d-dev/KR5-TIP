function parsePort(raw) {
  if (!/^\d+$/.test(raw)) {
    throw new Error('API_PORT должен быть целым числом от 1024 до 65535.');
  }
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error('API_PORT должен быть целым числом от 1024 до 65535.');
  }
  return port;
}

function parseBoolean(raw, name) {
  if (raw === undefined) {
    return false;
  }
  if (raw === 'true') {
    return true;
  }
  if (raw === 'false') {
    return false;
  }
  throw new Error(`${name} должен быть true или false.`);
}

export function readConfig(env = process.env) {
  const connectionString = env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('Не задан DATABASE_URL. Создайте .env по образцу .env.example.');
  }
  const host = (env.API_HOST ?? '127.0.0.1').trim();
  const mode = env.NODE_ENV ?? 'development';
  const level = env.LOG_LEVEL ?? 'info';
  const version = env.RELEASE_VERSION ?? '1.0.0';
  if (!host) {
    throw new Error('API_HOST');
  }
  if (!['production', 'development', 'test'].includes(mode)) {
    throw new Error('NODE_ENV');
  }
  if (!['debug', 'info', 'warn', 'error'].includes(level)) {
    throw new Error('LOG_LEVEL');
  }
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error('RELEASE_VERSION');
  }
  if (mode === 'production' && env.ENABLE_DEBUG_RESET === 'true') {
    throw new Error('ENABLE_DEBUG_RESET');
  }
  return {
    host,
    mode,
    level,
    version,
    port: parsePort(env.API_PORT ?? '5505'),
    connectionString,
    enableDebugReset: parseBoolean(env.ENABLE_DEBUG_RESET, 'ENABLE_DEBUG_RESET'),
  };
}
