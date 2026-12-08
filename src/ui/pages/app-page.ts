import type { Page } from '@playwright/test';

export abstract class AppPage {
  constructor(readonly page: Page) {}
}

export type PageType<T extends AppPage> = { new (page: Page): T; readonly path: string };
