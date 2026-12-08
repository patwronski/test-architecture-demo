import type { TestDetails } from '@playwright/test';

// A known defect is pinned: the test asserts what the application does today, so it fails the day
// the bug is fixed. Unlike test.fail(), an unrelated error (e.g. registration down) still fails the test.
export function knownBug(description: string): TestDetails {
  return { tag: '@known-bug', annotation: { type: 'known bug', description } };
}
