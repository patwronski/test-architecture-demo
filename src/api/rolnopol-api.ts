import type { APIRequestContext } from '@playwright/test';
import { AnimalsApi } from './clients/animals.ts';
import { AuthApi } from './clients/auth.ts';
import { FinancialApi } from './clients/financial.ts';
import { MarketplaceApi } from './clients/marketplace.ts';
import { UsersApi } from './clients/users.ts';
import { Http } from './http.ts';

export class RolnopolApi {
  readonly auth: AuthApi;
  readonly users: UsersApi;
  readonly financial: FinancialApi;
  readonly animals: AnimalsApi;
  readonly marketplace: MarketplaceApi;

  constructor(
    private readonly request: APIRequestContext,
    token?: string,
  ) {
    const http = new Http(request, token);
    this.auth = new AuthApi(http);
    this.users = new UsersApi(http);
    this.financial = new FinancialApi(http);
    this.animals = new AnimalsApi(http);
    this.marketplace = new MarketplaceApi(http);
  }

  as(token: string) {
    return new RolnopolApi(this.request, token);
  }
}
