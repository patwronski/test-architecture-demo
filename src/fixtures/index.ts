import { mergeTests } from '@playwright/test';
import { test as apiTest } from './api.fixture.ts';
import { test as dataTest } from './data.fixture.ts';

export const test = mergeTests(dataTest, apiTest);
export { expect } from '@playwright/test';
