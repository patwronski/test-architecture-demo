import { test } from '@playwright/test';

// Reports an action as a boxed step named after its class and method, e.g. "LoginForm: sign in".
export function step<This extends object, Args extends unknown[], Return>(
  action: (this: This, ...args: Args) => Promise<Return>,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Promise<Return>>,
) {
  const name = String(context.name)
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase();

  return function (this: This, ...args: Args) {
    return test.step(`${this.constructor.name}: ${name}`, () => action.apply(this, args), { box: true });
  };
}
