import { ApiMocker } from '@mocks/api-mocker.ts';
import { test as base } from '@playwright/test';

export const test = base.extend<{ mocks: ApiMocker }>({
  mocks: async ({ page }, use, testInfo) => {
    const mocks = new ApiMocker(page);
    await mocks.isolate();
    await mocks.appShell();

    await use(mocks);

    if (mocks.blocked.length > 0) {
      await testInfo.attach('blocked requests', { body: mocks.blocked.join('\n'), contentType: 'text/plain' });
    }
  },
});
