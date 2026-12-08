import { defineConfig, devices, type Project, type ReporterDescription } from '@playwright/test';
import { env } from './config/env.ts';

const isCI = Boolean(process.env.CI);

const browsers = env.crossBrowser
  ? { chromium: devices['Desktop Chrome'], firefox: devices['Desktop Firefox'], webkit: devices['Desktop Safari'] }
  : { chromium: devices['Desktop Chrome'] };

const allure: ReporterDescription = [
  'allure-playwright',
  {
    resultsDir: 'allure-results',
    environmentInfo: {
      environment: env.name,
      'base url': env.baseUrl,
      'run id': env.runId,
      FAKER_SEED: String(env.fakerSeed),
    },
  },
];

const gate = env.visualGate ? ['visual-chromium'] : [];

// Mocked and visual tests render fixed data, so the clock's timezone must not depend on the machine.
const fixedTimezone = { timezoneId: 'UTC' };

const uiProjects = Object.entries(browsers).flatMap(([browser, device]): Project[] => [
  { name: `e2e-${browser}`, testDir: 'tests/e2e', use: device, dependencies: ['setup', ...gate] },
  { name: `mocked-${browser}`, testDir: 'tests/mocked', use: { ...device, ...fixedTimezone }, dependencies: gate },
]);

export default defineConfig({
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 4 : undefined,
  globalTimeout: isCI ? 20 * 60_000 : undefined,
  reporter: isCI ? [['dot'], ['github'], ['blob'], allure] : [['list'], ['html', { open: 'never' }], allure],
  globalSetup: './config/global-setup.ts',
  updateSnapshots: isCI ? 'none' : 'missing',

  expect: {
    // ARIA snapshots read the same on every OS; screenshots are stored per platform and only Linux ones are committed.
    toMatchAriaSnapshot: { pathTemplate: '{testDir}/__aria__/{testFileName}/{arg}{ext}' },
    toHaveScreenshot: { pathTemplate: '{testDir}/__screenshots__/{platform}/{testFileName}/{arg}{ext}' },
  },

  use: {
    baseURL: env.baseUrl,
    trace: isCI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'setup', testDir: 'tests/setup', testMatch: '*.setup.ts' },
    ...(env.visualGate
      ? [{ name: 'visual-chromium', testDir: 'tests/visual', use: { ...devices['Desktop Chrome'], ...fixedTimezone } }]
      : []),
    { name: 'api', testDir: 'tests/api', dependencies: ['setup'] },
    ...uiProjects,
    // Fails on purpose to show screenshots, videos, traces and diffs in the reports; never part of `npm test`.
    // One retry, because CI records the trace on the first retry.
    ...(env.failureDemo
      ? [
          {
            name: 'failure-demo',
            testDir: 'tests/failure-demo',
            retries: 1,
            use: { ...devices['Desktop Chrome'], ...fixedTimezone },
            dependencies: ['setup'],
          },
        ]
      : []),
  ],

  webServer: env.startSut
    ? {
        command: 'node api/index.js',
        cwd: 'app/rolnopol',
        url: `${env.baseUrl}/api/v1/healthcheck`,
        // Test mode lifts the per-IP rate limit and keeps the auth cookie working over http.
        // App logs stay out of the test output; `npm run sut:start` shows them when needed.
        env: { NODE_ENV: 'test', PORT: String(env.sutPort) },
        reuseExistingServer: !isCI,
        timeout: 120_000,
        stdout: 'ignore',
        stderr: 'ignore',
      }
    : undefined,
});
