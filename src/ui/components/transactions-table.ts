import { Component } from '../component.ts';

export class TransactionsTable extends Component {
  readonly rows = this.root.locator('tbody tr');
  // The app shows loading, empty and error states as a single message in place of the table.
  readonly message = this.root.locator('.loading, .error');

  row(description: string) {
    return this.rows.filter({ hasText: description });
  }
}
