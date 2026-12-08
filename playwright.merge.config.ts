import { defineConfig } from '@playwright/test';

// Browser jobs run in the Playwright container (/__w/...), the API job on the plain runner (/home/runner/...),
// so their blob reports record different absolute paths. Merging needs one shared root: this repository.
export default defineConfig({ testDir: '.' });
