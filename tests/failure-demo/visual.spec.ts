import { expect, test } from '@fixtures';
import { LoginPage } from '@ui/pages/login.page.ts';

// Fails on purpose: renders the login page exactly like the visual gate does (the mocks fixture gives the same
// app shell and blocks everything else), injects a simulated CSS regression and compares the result with a copy
// of the real login baseline, so the report shows expected, actual and diff images.
test('deliberate failure: the login button changed colour', { tag: '@failure-demo' }, async ({
  app,
  page,
  mocks: _isolated,
}) => {
  test.skip(process.platform !== 'linux', 'Pixel baselines are rendered in the Linux CI container');
  await page.clock.setFixedTime('2026-06-15T10:00:00Z');

  const login = await app.open(LoginPage);
  await login.form.submit.evaluate((button) => button.style.setProperty('background', '#c0392b', 'important'));

  await expect(page).toHaveScreenshot('login.png', { fullPage: true });
});
