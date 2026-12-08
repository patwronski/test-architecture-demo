import { env } from '@config';
import { expect, test as setup } from '@playwright/test';

// Serial: if the guard fails, the reset must not wipe whatever server is listening.
setup.describe.configure({ mode: 'serial' });

const syntheticHeaders = env.syntheticToken ? { 'X-Synthetic-Token': env.syntheticToken } : undefined;

// A reused `npm start` allows 100 API calls per 30 s, and parallel workers would fail with 429s.
setup('server does not rate limit test traffic', async ({ request }) => {
  const response = await request.get('/api/v1/feature-flags', { headers: syntheticHeaders });
  const limit = Number(response.headers()['ratelimit-limit'] ?? Number.POSITIVE_INFINITY);

  const hint = 'Rolnopol is rate limiting: start it with NODE_ENV=test or set SYNTHETIC_TOKEN';
  expect(limit, hint).toBeGreaterThan(10_000);
});

// Wipes every table, so it runs once per server; tests create their own data.
setup('restore base database', async ({ request }) => {
  setup.skip(!env.resetDb, 'RESET_DB is off for this environment');

  const response = await request.post('/api/debug/database/restore-base');

  expect(response.status()).toBe(200);
});
