import { appVersion, featureFlagsResponse } from '@api/schemas/app.ts';
import { env } from '@config';
import type { Page } from '@playwright/test';
import type { z } from 'zod';

const origin = new URL(env.baseUrl).origin;

function endpoint(path: string) {
  return (url: URL) => url.origin === origin && url.pathname === `/api/v1/${path}`;
}

// Payloads go through the same zod contracts as the API tests, so a mock cannot drift from the real API.
export class ApiMocker {
  readonly blocked: string[] = [];

  constructor(private readonly page: Page) {}

  // Blocks every request the test did not mock, API calls and third-party hosts alike.
  // Routes registered later take precedence, so explicit mocks still answer.
  async isolate() {
    await this.page.route(
      (url) => url.origin !== origin || url.pathname.startsWith('/api/'),
      (route) => {
        this.blocked.push(`${route.request().method()} ${route.request().url()}`);
        return route.abort('blockedbyclient');
      },
    );
  }

  // What the header and footer of every page ask for: no optional features, a fixed version.
  async appShell() {
    await this.respond('feature-flags', featureFlagsResponse, { flags: {} });
    const version = appVersion.parse({ version: 'mocked' });
    await this.page.route(
      (url) => url.origin === origin && url.pathname === '/api/version',
      (route) => route.fulfill({ json: version }),
    );
  }

  async respond<S extends z.ZodType>(path: string, schema: S, data: z.input<S>) {
    schema.parse(data);
    await this.page.route(endpoint(path), (route) => route.fulfill({ json: { success: true, data } }));
  }

  async fail(path: string, status: number, error: string) {
    await this.page.route(endpoint(path), (route) => route.fulfill({ status, json: { success: false, error } }));
  }

  // Holds the response until the test releases it, so a loading state is asserted without guessing timings.
  async hold<S extends z.ZodType>(path: string, schema: S, data: z.input<S>) {
    schema.parse(data);
    const { promise: released, resolve: release } = Promise.withResolvers<void>();
    await this.page.route(endpoint(path), async (route) => {
      await released;
      await route.fulfill({ json: { success: true, data } });
    });
    return release;
  }
}
