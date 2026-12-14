import { randomUUID } from 'node:crypto';

const levels = ['debug', 'info', 'warn', 'error'];
export function createLogger({
  level = 'info',
  write = (line) => process.stdout.write(line + '\n'),
} = {}) {
  const redact = (key, value) =>
    /password|authorization|cookie|connectionString|token|database_url/i.test(key)
      ? '[hidden]'
      : value;
  return (severity, event, fields = {}) => {
    if (levels.indexOf(severity) < levels.indexOf(level)) {
      return;
    }
    const time = new Date().toISOString();
    write(JSON.stringify({ time, level: severity, event, ...fields }, redact));
  };
}

export function requestLogger(log) {
  return (req, res, next) => {
    const start = performance.now();
    const requestId = randomUUID();
    res.set('X-Request-Id', requestId);
    res.once('finish', () => {
      log('info', 'http', {
        requestId,
        method: req.method,
        path: req.originalUrl.split('?')[0],
        status: res.statusCode,
        durationMs: Math.round(performance.now() - start),
      });
    });
    next();
  };
}
