import test from 'node:test';
import assert from 'node:assert/strict';
import { readConfig } from '../../src/config.js';

test('Конфигурация сервера и запрет сброса в production', () => {
  const config = (opts) => readConfig({ DATABASE_URL: 'postgresql://example', ...opts });
  const { host, mode, level, version } = config({});
  assert.deepEqual([host, mode, level, version], ['127.0.0.1', 'development', 'info', '1.0.0']);
  assert.equal(config({ API_HOST: '0.0.0.0' }).host, '0.0.0.0');
  for (const opts of [
    { API_HOST: ' ' },
    { LOG_LEVEL: 'bad' },
    { NODE_ENV: 'bad' },
    { RELEASE_VERSION: 'v1' },
    { NODE_ENV: 'production', ENABLE_DEBUG_RESET: 'true' },
  ]) {
    assert.throws(() => config(opts));
  }
});
