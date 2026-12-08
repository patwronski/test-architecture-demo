import { buildUser } from '@data/factories.ts';
import type { TestUser } from '@data/users.ts';
import { expect, test } from '@fixtures';
import { LoginPage } from '@ui/pages/login.page.ts';
import { ProfilePage } from '@ui/pages/profile.page.ts';

test.describe('sign in', () => {
  test('registered farmer signs in and lands on their profile', { tag: '@smoke' }, async ({ app, page, users }) => {
    const farmer = await users.create();

    const login = await app.open(LoginPage);
    await login.form.signIn(farmer);

    await expect(page).toHaveURL(ProfilePage.path);
    await expect(app.navbar.profile).toHaveText(`Welcome, ${farmer.displayedName}`);
    await expect(app.navbar.logout).toBeVisible();
  });

  const rejectedByServer = [
    { name: 'wrong password', credentials: (farmer: TestUser) => ({ ...farmer, password: `${farmer.password}x` }) },
    { name: 'unknown email', credentials: (farmer: TestUser) => ({ ...farmer, email: buildUser().email }) },
  ];

  for (const { name, credentials } of rejectedByServer) {
    test(`${name} is rejected by the server`, async ({ app, page, context, users }) => {
      const farmer = await users.create();

      const login = await app.open(LoginPage);
      await login.form.signIn(credentials(farmer));

      await expect(app.notifications.error).toHaveText('Invalid credentials');
      await expect(page).toHaveURL(LoginPage.path);
      expect(await context.cookies()).not.toContainEqual(expect.objectContaining({ name: 'rolnopolToken' }));
    });
  }

  const rejectedByForm = [
    {
      name: 'malformed email',
      input: { email: 'farmer.example.com' },
      field: 'email',
      error: 'Please enter a valid email address',
    },
    { name: 'empty password', input: { password: '' }, field: 'password', error: 'Password is required' },
  ] as const;

  for (const { name, input, field, error } of rejectedByForm) {
    test(`${name} is stopped by the form before reaching the server`, async ({ app, page }) => {
      const loginRequests: string[] = [];
      page.on('request', (request) => request.url().endsWith('/api/v1/login') && loginRequests.push(request.url()));

      const login = await app.open(LoginPage);
      await login.form.signIn({ ...buildUser(), ...input });

      await expect(login.form.errorFor(login.form[field])).toHaveText(error);
      await expect(page).toHaveURL(LoginPage.path);
      expect(loginRequests).toHaveLength(0);
    });
  }
});
