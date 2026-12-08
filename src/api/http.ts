import { env } from '@config';
import type { APIRequestContext, APIResponse } from '@playwright/test';
import { z } from 'zod';

const envelope = z.discriminatedUnion('success', [
  z.object({ success: z.literal(true), data: z.unknown().optional() }),
  z.object({ success: z.literal(false), error: z.string() }),
]);

type Envelope = z.infer<typeof envelope>;

// Every response is checked against the envelope, error responses included.
// The payload schema is applied when a test asks for the data.
export class ApiResponse<T> {
  private constructor(
    readonly status: number,
    private readonly body: Envelope,
    private readonly schema: z.ZodType<T>,
    private readonly endpoint: string,
  ) {}

  static async from<T>(response: APIResponse, schema: z.ZodType<T>, endpoint: string) {
    const status = response.status();
    const text = await response.text();
    const body = envelope.safeParse(parseJson(text));

    if (!body.success) {
      throw new Error(`${endpoint} responded ${status} with an unexpected body:\n${text.slice(0, 500)}`);
    }
    if (body.data.success !== response.ok()) {
      throw new Error(`${endpoint} responded ${status} but the body says success: ${body.data.success}`);
    }
    return new ApiResponse(status, body.data, schema, endpoint);
  }

  get ok() {
    return this.body.success;
  }

  get error() {
    return this.body.success ? undefined : this.body.error;
  }

  data(): T {
    if (!this.body.success) {
      throw new Error(`${this.endpoint} responded ${this.status}: ${this.body.error}`);
    }
    const result = this.schema.safeParse(this.body.data);
    if (!result.success) {
      throw new Error(`${this.endpoint} does not match its contract:\n${z.prettifyError(result.error)}`);
    }
    return result.data;
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

// Lets a test either await the full response (status, error) or go straight to the data:
// `await api.financial.account()` vs `await api.financial.account().data()`.
export class ApiCall<T> implements PromiseLike<ApiResponse<T>> {
  constructor(private readonly response: Promise<ApiResponse<T>>) {}

  // biome-ignore lint/suspicious/noThenProperty: an ApiCall is meant to be awaited like a promise
  then<A = ApiResponse<T>, B = never>(
    onFulfilled?: ((value: ApiResponse<T>) => A | PromiseLike<A>) | null,
    onRejected?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ) {
    return this.response.then(onFulfilled, onRejected);
  }

  async data() {
    return (await this.response).data();
  }
}

export class Http {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token?: string,
  ) {}

  get<T>(path: string, schema: z.ZodType<T>) {
    return this.send('GET', path, schema);
  }

  post<T>(path: string, schema: z.ZodType<T>, body?: object) {
    return this.send('POST', path, schema, body);
  }

  delete<T>(path: string, schema: z.ZodType<T>) {
    return this.send('DELETE', path, schema);
  }

  private send<T>(method: string, path: string, schema: z.ZodType<T>, body?: object) {
    const endpoint = `${method} /api/v1/${path}`;
    const response = this.request
      .fetch(`/api/v1/${path}`, { method, data: body, headers: this.headers() })
      .then((raw) => ApiResponse.from(raw, schema, endpoint));
    return new ApiCall(response);
  }

  private headers() {
    const headers: Record<string, string> = {};
    if (this.token) headers.Authorization = `Bearer ${this.token}`;
    if (env.syntheticToken) headers['X-Synthetic-Token'] = env.syntheticToken;
    return headers;
  }
}
