import { StatsPanel } from '../components/stats-panel.ts';
import { TransactionsTable } from '../components/transactions-table.ts';
import { AppPage } from './app-page.ts';

export class FinancialPage extends AppPage {
  static readonly path = '/financial.html';

  readonly balance = this.page.locator('#current-balance');
  readonly stats = new StatsPanel(this.page.locator('.stats-grid'));
  readonly transactions = new TransactionsTable(this.page.locator('#transactions-container'));
}
