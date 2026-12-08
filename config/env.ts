import { resolve } from 'node:path';
import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

const testEnv = z.enum(['local', 'ci']).parse(process.env.TEST_ENV ?? (process.env.CI ? 'ci' : 'local'));

// Variables already set in the shell win over both files.
loadDotenv({
  path: [`${testEnv}.local.env`, `${testEnv}.env`].map((file) => resolve(import.meta.dirname, 'environments', file)),
  quiet: true,
});

const flag = z.enum(['true', 'false']).transform((value) => value === 'true');

const schema = z
  .object({
    BASE_URL: z.url().optional(),
    START_SUT: flag,
    SUT_PORT: z.coerce.number().int().positive(),
    RESET_DB: flag,
    SYNTHETIC_TOKEN: z.string().min(1).optional(),
    FAKER_SEED: z.coerce.number().int().optional(),
    CROSS_BROWSER: flag.default(false),
    VISUAL_GATE: flag.default(true),
  })
  .refine((vars) => vars.START_SUT || vars.BASE_URL, {
    path: ['BASE_URL'],
    message: 'required when START_SUT=false',
  })
  .refine((vars) => !vars.START_SUT || !vars.BASE_URL || new URL(vars.BASE_URL).port === String(vars.SUT_PORT), {
    path: ['BASE_URL'],
    message: 'must use SUT_PORT when START_SUT=true, or tests hit a different server than the one started',
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid test environment "${testEnv}":\n${z.prettifyError(parsed.error)}`);
}

const vars = parsed.data;

export const env = {
  name: testEnv,
  baseUrl: vars.BASE_URL ?? `http://localhost:${vars.SUT_PORT}`,
  startSut: vars.START_SUT,
  sutPort: vars.SUT_PORT,
  resetDb: vars.RESET_DB,
  syntheticToken: vars.SYNTHETIC_TOKEN,
  fakerSeed: vars.FAKER_SEED,
  crossBrowser: vars.CROSS_BROWSER,
  visualGate: vars.VISUAL_GATE,
} as const;
