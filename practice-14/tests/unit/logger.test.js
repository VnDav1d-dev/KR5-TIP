import test from 'node:test';
import assert from 'node:assert/strict';
import { createLogger } from '../../src/logger.js';

test('JSON, уровень события и сокрытие чувствительных полей', () => {
  const lines = [];
  const log = createLogger({ level: 'warn', write: (line) => lines.push(line) });
  log('info', 'ignored');
  log('warn', 'example', {
    headers: { authorization: 'secret', cookie: 'secret' },
    password: 'secret',
    connectionString: 'secret',
  });
  assert.equal(lines.length, 1);
  assert.doesNotMatch(lines[0], /secret/);
  const entry = JSON.parse(lines[0]);
  assert.ok(Date.parse(entry.time));
  assert.equal(entry.level, 'warn');
  assert.equal(entry.event, 'example');
});
