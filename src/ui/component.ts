import type { Locator } from '@playwright/test';

// Every component is rooted at its element in the page, and finds its children inside that root only.
export abstract class Component {
  constructor(readonly root: Locator) {}
}
