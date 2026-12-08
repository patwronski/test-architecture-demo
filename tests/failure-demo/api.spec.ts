import { expect, test } from '@fixtures';

// Fails on purpose: shows what a failed API check looks like in the reports. API tests have no browser,
// so the evidence is the assertion diff and the request details, not a screenshot.
test('deliberate failure: a new account is opened in euro', { tag: '@failure-demo' }, async ({ users }) => {
  const farmer = await users.create();

  const account = await farmer.api.financial.account().data();

  expect(account.currency).toBe('EUR');
});
