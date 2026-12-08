import { buildUser } from '@data/factories.ts';
import { expect, test } from '@fixtures';
import { LoginPage } from '@ui/pages/login.page.ts';
import { ProfilePage } from '@ui/pages/profile.page.ts';
import { RegisterPage } from '@ui/pages/register.page.ts';

test('new farmer registers, signs in and sees their profile', { tag: '@smoke' }, async ({ app, page, api }) => {
  const farmer = buildUser();

  const registration = await app.open(RegisterPage);
  await registration.form.register(farmer);

  await expect(app.notifications.success).toHaveText('Registration successful!');
  await expect(page).toHaveURL(LoginPage.path);

  await app.on(LoginPage).form.signIn(farmer);

  await expect(page).toHaveURL(ProfilePage.path);
  const profile = app.on(ProfilePage);
  await expect(profile.displayedName).toHaveText(farmer.displayedName);
  await expect(profile.email).toHaveText(farmer.email);
  await expect(app.navbar.profile).toHaveText(`Welcome, ${farmer.displayedName}`);

  const { user } = await api.auth.login(farmer).data();
  await expect(profile.userId).toHaveText(String(user.id));
});
