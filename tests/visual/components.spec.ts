import { expect, test } from '@fixtures';
import type { ApiMocker } from '@mocks/api-mocker.ts';
import { farmWithHistory, signedInFarmer } from '@mocks/scenarios.ts';
import type { Locator } from '@playwright/test';
import type { App } from '@ui/app.ts';
import { FinancialPage } from '@ui/pages/financial.page.ts';
import { LoginPage } from '@ui/pages/login.page.ts';

type Render = (context: { app: App; mocks: ApiMocker }) => Promise<Locator>;

const components: { name: string; signedIn: boolean; render: Render }[] = [
  {
    name: 'navbar-signed-out',
    signedIn: false,
    render: async ({ app }) => {
      await app.open(LoginPage);
      return app.navbar.root;
    },
  },
  {
    name: 'navbar-signed-in',
    signedIn: true,
    render: async ({ app }) => {
      await app.open(FinancialPage);
      return app.navbar.root;
    },
  },
  {
    name: 'footer',
    signedIn: false,
    render: async ({ app }) => {
      await app.open(LoginPage);
      return app.footer.root;
    },
  },
  {
    name: 'stats-panel',
    signedIn: true,
    render: async ({ app }) => {
      const dashboard = await app.open(FinancialPage);
      return dashboard.stats.root;
    },
  },
  {
    name: 'transactions-table',
    signedIn: true,
    render: async ({ app }) => {
      const dashboard = await app.open(FinancialPage);
      return dashboard.transactions.root;
    },
  },
  {
    name: 'error-notification',
    signedIn: true,
    render: async ({ app, mocks }) => {
      await mocks.fail('financial/account', 500, 'Database unavailable');
      await app.open(FinancialPage);
      return app.notifications.root;
    },
  },
  {
    name: 'login-form-with-errors',
    signedIn: false,
    render: async ({ app }) => {
      const login = await app.open(LoginPage);
      await login.form.signIn({ email: 'farmer.example.com', password: '' });
      return login.form.root;
    },
  },
];

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2026-06-15T10:00:00Z');
});

for (const component of components) {
  test.describe(component.name, () => {
    let target: Locator;

    test.beforeEach(async ({ app, mocks, signIn }) => {
      if (component.signedIn) {
        await signedInFarmer(mocks, signIn);
        await farmWithHistory(mocks);
      }
      target = await component.render({ app, mocks });
      await target.waitFor();
    });

    test('structure', async () => {
      await expect(target).toMatchAriaSnapshot({ name: `${component.name}.aria.yml` });
    });

    test('pixels', async () => {
      test.skip(process.platform !== 'linux', 'Pixel baselines are rendered in the Linux CI container');
      await expect(target).toHaveScreenshot(`${component.name}.png`);
    });
  });
}
