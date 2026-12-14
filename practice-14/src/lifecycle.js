export function createShutdown({ server, pool, log, timeoutMs = 8000 }) {
  let pending;
  async function close(signal) {
    let timer;
    const stop = async () => {
      await new Promise((resolve) => server.close(resolve));
      await pool.end();
      log('info', 'stopped', { signal });
    };
    try {
      await Promise.race([
        stop(),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('timeout')), timeoutMs);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  }
  return (signal) => (pending ??= close(signal));
}
