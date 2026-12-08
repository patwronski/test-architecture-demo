import { env } from '@config';
import { faker } from '@faker-js/faker';
import { test as base } from '@playwright/test';

// Seeding per test (run seed + test id) keeps generated data reproducible no matter
// which worker picks the test up or in what order.
function seedFor(testId: string) {
  let hash = env.fakerSeed;
  for (const char of testId) {
    hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0;
  }
  return hash >>> 0;
}

export const test = base.extend<{ fakerSeed: void }>({
  fakerSeed: [
    async ({}, use, testInfo) => {
      faker.seed(seedFor(testInfo.testId));
      testInfo.annotations.push({ type: 'faker seed', description: `FAKER_SEED=${env.fakerSeed}` });
      await use();
    },
    { auto: true },
  ],
});
