import { expect, test } from '@fixtures';
import { LoginPage } from '@ui/pages/login.page.ts';

// Fails on purpose: shows the screenshot, video and trace attached to a failed UI test.
test('deliberate failure: the navbar greets a returning farmer', { tag: '@failure-demo' }, async ({ app, users }) => {
  const farmer = await users.create();

  const login = await app.open(LoginPage);
  await login.form.signIn(farmer);

  await expect(app.navbar.profile).toHaveText(`Welcome back, ${farmer.displayedName}`);
});
