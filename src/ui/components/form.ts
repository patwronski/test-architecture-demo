import type { Locator } from '@playwright/test';
import { Component } from '../component.ts';

// Mirrors public/js/components/form.js, which every form in the app is built on.
export abstract class Form extends Component {
  // The app appends a validation message as role="alert" next to the invalid input.
  errorFor(input: Locator) {
    return input.locator('..').getByRole('alert');
  }
}
