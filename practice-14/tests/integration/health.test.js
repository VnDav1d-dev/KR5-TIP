import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../../src/app.js';
import { startServer, request } from '../support/http.js';

test('Liveness без БД, readiness и журнал HTTP', async (t) => {
  let calls = 0;
  const logs = [];
  const store = {
    async ping() {
      calls++;
      return true;
    },
  };
  const api = await startServer(
    createApp({ store, log: (...args) => logs.push(args), version: '1.2.3' }),
  );
  t.after(api.close);
  const live = await request(api.origin, '/health/live');
  assert.equal(live.response.status, 200);
  assert.equal(calls, 0);
  const ready = await request(api.origin, '/health/ready');
  assert.equal(ready.response.status, 200);
  assert.deepEqual(ready.body, { status: 'ready', version: '1.2.3' });
  const [level, event, fields] = logs[1];
  assert.equal(level, 'info');
  assert.equal(event, 'http');
  assert.equal(fields.requestId, ready.response.headers.get('x-request-id'));
  assert.deepEqual([fields.method, fields.path, fields.status], ['GET', '/health/ready', 200]);
  assert.ok(fields.durationMs >= 0);
});
test('Недоступная БД даёт 503 без раскрытия причины', async (t) => {
  const api = await startServer(
    createApp({
      store: {
        async ping() {
          throw Error('secret');
        },
      },
    }),
  );
  t.after(api.close);
  const result = await request(api.origin, '/health/ready');
  assert.equal(result.response.status, 503);
  assert.doesNotMatch(JSON.stringify(result.body), /secret/);
});
