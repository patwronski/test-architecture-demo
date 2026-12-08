import { expect, test } from '@fixtures';
import { farmWithHistory, signedInFarmer } from '@mocks/scenarios.ts';
import type { AppPage, PageType } from '@ui/pages/app-page.ts';
import { FinancialPage } from '@ui/pages/financial.page.ts';
import { LoginPage } from '@ui/pages/login.page.ts';
import { RegisterPage } from '@ui/pages/register.page.ts';

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2026-06-15T10:00:00Z');
});

const screens: { name: string; signedIn: boolean; page: PageType<AppPage> }[] = [
  { name: 'login', signedIn: false, page: LoginPage },
  { name: 'register', signedIn: false, page: RegisterPage },
  { name: 'financial-dashboard', signedIn: true, page: FinancialPage },
];

for (const screen of screens) {
  test.describe(`${screen.name} page`, () => {
    test.beforeEach(async ({ app, mocks, signIn }) => {
      if (screen.signedIn) {
        await signedInFarmer(mocks, signIn);
        await farmWithHistory(mocks);
      }
      await app.open(screen.page);
    });

    test('structure', async ({ page }) => {
      await expect(page.locator('body')).toMatchAriaSnapshot({ name: `${screen.name}.aria.yml` });
    });

    test('pixels', async ({ page }) => {
      test.skip(process.platform !== 'linux', 'Pixel baselines are rendered in the Linux CI container');
      await expect(page).toHaveScreenshot(`${screen.name}.png`, { fullPage: true });
    });
  });
}
