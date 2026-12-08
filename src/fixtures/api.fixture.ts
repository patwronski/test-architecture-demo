import { RolnopolApi } from '@api/rolnopol-api.ts';
import { Users } from '@data/users.ts';
import { test as base } from '@playwright/test';

type ApiFixtures = {
  api: RolnopolApi;
  users: Users;
};

// Users are not deleted after a test: Rolnopol keeps a deleted user's account and hands its id
// to the next registration, so cleanup would leak balances into parallel tests. Data is reset per run instead.
export const test = base.extend<ApiFixtures>({
  api: async ({ request }, use) => {
    await use(new RolnopolApi(request));
  },

  users: async ({ api }, use) => {
    await use(new Users(api));
  },
});
