import { Router } from 'express';
import { ApiError } from './errors.js';

export function createHealthRouter({ store, version }) {
  const router = Router();
  router.get('/health/live', (_req, res) => res.json({ status: 'ok' }));
  router.get(['/health/ready', '/api/health'], async (req, res) => {
    const ready = await store.ping().catch(() => false);
    if (!ready) {
      throw new ApiError(503, 'DATABASE_UNAVAILABLE', 'База недоступна');
    }
    if (req.path === '/health/ready') {
      return res.json({ status: 'ready', version });
    }
    res.json({
      status: 'ok',
      database: 'connected',
      uptimeSec: Math.floor(process.uptime()),
      memoryBytes: process.memoryUsage().rss,
    });
  });
  return router;
}
