import { z } from 'zod';

export const featureFlagsResponse = z.object({ flags: z.record(z.string(), z.boolean()) });

export const appVersion = z.object({ version: z.string() });
