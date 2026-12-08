import { env } from '@config';
import { test } from '@playwright/test';

let sequence = 0;

export function uniqueEmail() {
  sequence += 1;
  return `pw-${env.runId}-w${test.info().workerIndex}-${sequence}@rolnopol.test`;
}
