import assert from 'node:assert/strict';
import { createPool } from '../src/db.js';

const pool = createPool(process.env.DATABASE_URL);
const client = await pool.connect();
const read = async () => {
  const result = await client.query('SELECT completed FROM tasks WHERE id = 4');
  return result.rows[0].completed;
};

async function changeTask(priority) {
  await client.query('BEGIN');
  try {
    const result = await client.query(
      'UPDATE tasks SET completed = NOT completed WHERE id = 4 RETURNING completed',
    );
    console.log('BEGIN → UPDATE 1: completed =', result.rows[0].completed);
    await client.query('UPDATE tasks SET priority = $1 WHERE id = 4', [priority]);
    await client.query('COMMIT');
  } catch (error) {
    const result = await client.query('ROLLBACK');
    console.log('UPDATE 2:', error.code, error.constraint);
    console.log(result.command);
    throw error;
  }
}

try {
  const before = await read();
  console.log('Before: id = 4, completed =', before);
  await assert.rejects(changeTask('invalid'), {
    code: '23514',
    constraint: 'tasks_priority_valid',
  });
  const after = await read();
  assert.equal(after, before);
  console.log('After:  id = 4, completed =', after, '— OK');
} finally {
  client.release();
  await pool.end();
}
