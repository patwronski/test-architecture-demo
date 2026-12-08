import { mergeTests } from '@playwright/test';
import { test as apiTest } from './api.fixture.ts';
import { test as dataTest } from './data.fixture.ts';
import { test as uiTest } from './ui.fixture.ts';

export const test = mergeTests(dataTest, apiTest, uiTest);
export { expect } from '@playwright/test';
