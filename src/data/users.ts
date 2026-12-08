import type { NewUser } from '@api/clients/auth.ts';
import type { RolnopolApi } from '@api/rolnopol-api.ts';
import { test } from '@playwright/test';
import { buildUser, income } from './factories.ts';

export type TestUser = NewUser & { id: number; token: string; api: RolnopolApi };

export class Users {
  constructor(private readonly api: RolnopolApi) {}

  // Boxed, so a failure here is reported at the test line that asked for the user, not deep inside the API layer.
  create({ balance = 0, ...overrides }: Partial<NewUser> & { balance?: number } = {}): Promise<TestUser> {
    const title = balance > 0 ? `create user with ${balance} ROL` : 'create user';

    return test.step(
      title,
      async () => {
        const details = buildUser(overrides);
        const session = await this.api.auth.register(details).data();
        const api = this.api.as(session.token);

        if (balance > 0) {
          await api.financial.addTransaction(income(balance)).data();
        }
        return { ...details, id: session.user.id, token: session.token, api };
      },
      { box: true },
    );
  }
}
