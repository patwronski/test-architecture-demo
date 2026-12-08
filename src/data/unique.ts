import { env } from '@config';
import { test } from '@playwright/test';

let sequence = 0;

// Unique across workers and runs, and traceable back to the run that created the data.
export function uniqueId() {
  sequence += 1;
  return `${env.runId}-w${test.info().workerIndex}-${sequence}`;
}

export function uniqueEmail() {
  return `pw-${uniqueId()}@rolnopol.test`;
}
