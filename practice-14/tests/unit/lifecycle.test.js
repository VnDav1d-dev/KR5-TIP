import test from 'node:test';
import assert from 'node:assert/strict';
import { createShutdown } from '../../src/lifecycle.js';

test('Сервер и пул закрываются один раз до записи в журнал', async () => {
  const events = [];
  const stop = createShutdown({
    server: {
      close(done) {
        events.push('close');
        done();
      },
    },
    pool: {
      end() {
        events.push('end');
      },
    },
    log: (_, event) => events.push(event),
  });
  const promise = stop('SIGTERM');
  assert.equal(stop('SIGINT'), promise);
  await promise;
  assert.deepEqual(events, ['close', 'end', 'stopped']);
});
test('Остановка ограничена таймаутом', async () => {
  const stop = createShutdown({ server: { close() {} }, timeoutMs: 10 });
  await assert.rejects(stop(), /timeout/);
});
