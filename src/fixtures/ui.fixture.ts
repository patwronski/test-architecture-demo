import { env } from '@config';
import type { TestUser } from '@data/users.ts';
import { test as base } from '@playwright/test';
import { App } from '@ui/app.ts';

type UiFixtures = {
  app: App;
  signIn: (user: Pick<TestUser, 'id' | 'token' | 'displayedName'>) => Promise<void>;
};

export const test = base.extend<UiFixtures>({
  app: async ({ page }, use) => {
    if (env.syntheticToken) {
      const token = env.syntheticToken;
      // Only the app's own API calls carry the token, never fonts or other third-party requests.
      await page.route(new URL('/api/**', env.baseUrl).href, (route) =>
        route.fallback({ headers: { ...route.request().headers(), 'x-synthetic-token': token } }),
      );
    }
    await use(new App(page));
  },

  signIn: async ({ context }, use) => {
    await use(async (user) => {
      // The cookies auth-service.js writes after a login through the form; the form itself is covered by login.spec.ts.
      const session = {
        rolnopolToken: user.token,
        rolnopolIsLogged: 'true',
        rolnopolUserId: String(user.id),
        rolnopolUserLabel: user.displayedName,
        rolnopolLoginTime: new Date().toISOString(),
      };
      await context.addCookies(Object.entries(session).map(([name, value]) => ({ name, value, url: env.baseUrl })));
    });
  },
});
