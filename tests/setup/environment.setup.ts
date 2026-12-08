import { env } from '@config';
import { expect, test as setup } from '@fixtures';

// Serial: if the guard fails, the reset must not wipe whatever server is listening,
// and the smoke check must not run while the reset is still rewriting the data.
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

// Every API and E2E test starts by registering users through these endpoints. If they are down,
// one clear failure here is better than every suite failing in its own setup.
setup('core API answers: register, sign in, profile, account', { tag: '@smoke' }, async ({ api, users }) => {
  const farmer = await users.create();

  const login = await api.auth.login({ email: farmer.email, password: farmer.password });
  expect(login.status).toBe(200);

  const profile = await farmer.api.users.profile().data();
  expect(profile.email).toBe(farmer.email);

  const account = await farmer.api.financial.account().data();
  expect(account.balance).toBe(0);
});
