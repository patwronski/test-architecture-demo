import { accountResponse, statisticsResponse, transactionPage } from '@api/schemas/financial.ts';
import { expect, test } from '@fixtures';
import { account, statistics, transaction, transactions } from '@mocks/payloads.ts';
import { signedInFarmer } from '@mocks/scenarios.ts';
import { knownBug } from '@support/known-bug.ts';
import { FinancialPage } from '@ui/pages/financial.page.ts';

test.describe('financial dashboard', () => {
  test.beforeEach(async ({ mocks, signIn }) => {
    await signedInFarmer(mocks, signIn);
  });

  test('shows balance and statistics in Polish number format', async ({ app, mocks }) => {
    await mocks.respond('financial/account', accountResponse, account(12345.5));
    await mocks.respond(
      'financial/stats',
      statisticsResponse,
      statistics({ totalIncome: 15000.75, totalExpenses: 2655.25, transactionCount: 3 }),
    );
    await mocks.respond('financial/transactions', transactionPage, transactions([]));

    const dashboard = await app.open(FinancialPage);

    await expect(dashboard.balance).toHaveText('12 345,50 ROL');
    await expect(dashboard.stats.value('Income')).toHaveText('15 000,75');
    await expect(dashboard.stats.value('Expenses')).toHaveText('2655,25');
    await expect(dashboard.stats.value('Transactions')).toHaveText('3');
    await expect(dashboard.stats.value('Net')).toHaveText('12 345,50');
  });

  test('negative net income is highlighted', async ({ app, mocks }) => {
    await mocks.respond('financial/account', accountResponse, account(0));
    await mocks.respond('financial/stats', statisticsResponse, statistics({ totalIncome: 100, totalExpenses: 250.5 }));
    await mocks.respond('financial/transactions', transactionPage, transactions([]));

    const dashboard = await app.open(FinancialPage);

    await expect(dashboard.stats.value('Net')).toHaveText('-150,50');
    await expect(dashboard.stats.value('Net')).toContainClass('negative');
  });

  test('history lists signed amounts with the running balance', async ({ app, mocks }) => {
    const history = [
      transaction({ type: 'income', amount: 150.25, description: 'Crop sale', balanceAfter: 150.25 }),
      transaction({ type: 'expense', amount: 50.1, description: 'Feed delivery', balanceAfter: 100.15 }),
    ];
    await mocks.respond('financial/account', accountResponse, account(100.15));
    await mocks.respond('financial/stats', statisticsResponse, statistics({}));
    await mocks.respond('financial/transactions', transactionPage, transactions(history));

    const dashboard = await app.open(FinancialPage);

    await expect(dashboard.transactions.rows).toHaveCount(2);
    await expect(dashboard.transactions.row('Crop sale')).toContainText('+150,25 ROL');
    await expect(dashboard.transactions.row('Feed delivery')).toContainText('-50,10 ROL');
    await expect(dashboard.transactions.row('Feed delivery')).toContainText('100,15 ROL');
  });

  test('empty history says there are no transactions', async ({ app, mocks }) => {
    await mocks.respond('financial/account', accountResponse, account(0));
    await mocks.respond('financial/stats', statisticsResponse, statistics({}));
    await mocks.respond('financial/transactions', transactionPage, transactions([]));

    const dashboard = await app.open(FinancialPage);

    await expect(dashboard.transactions.message).toHaveText('No transactions found');
    await expect(dashboard.transactions.rows).toHaveCount(0);
  });

  test('history shows a loading state until the server answers', async ({ app, mocks }) => {
    await mocks.respond('financial/account', accountResponse, account(25));
    await mocks.respond('financial/stats', statisticsResponse, statistics({}));
    const history = [transaction({ type: 'income', amount: 25, description: 'Egg sale', balanceAfter: 25 })];
    const release = await mocks.hold('financial/transactions', transactionPage, transactions(history));

    const dashboard = await app.open(FinancialPage);
    await expect(dashboard.transactions.message).toHaveText('Loading transactions...');

    release();
    await expect(dashboard.transactions.row('Egg sale')).toBeVisible();
    await expect(dashboard.transactions.message).toBeHidden();
  });

  test('failing history is explained in place of the table', async ({ app, mocks }) => {
    await mocks.respond('financial/account', accountResponse, account(0));
    await mocks.respond('financial/stats', statisticsResponse, statistics({}));
    await mocks.fail('financial/transactions', 503, 'Ledger offline');

    const dashboard = await app.open(FinancialPage);

    await expect(dashboard.transactions.message).toHaveText('Failed to load transactions: Ledger offline');
  });

  test(
    'failing account request is reported to the user',
    knownBug('The balance keeps its "0.00 ROL" placeholder, so a failed load looks like an empty account'),
    async ({ app, mocks }) => {
      await mocks.fail('financial/account', 500, 'Database unavailable');
      await mocks.respond('financial/stats', statisticsResponse, statistics({}));
      await mocks.respond('financial/transactions', transactionPage, transactions([]));

      const dashboard = await app.open(FinancialPage);

      await expect(app.notifications.error).toHaveText('Failed to load account: Database unavailable');
      await expect(dashboard.balance).toHaveText('0.00 ROL');
    },
  );

  test(
    'a failed request is reported once',
    knownBug('One failed account request shows three error toasts: the raw error twice, then the page message'),
    async ({ app, mocks }) => {
      await mocks.fail('financial/account', 500, 'Database unavailable');
      await mocks.respond('financial/stats', statisticsResponse, statistics({}));
      await mocks.respond('financial/transactions', transactionPage, transactions([]));

      await app.open(FinancialPage);

      await expect(app.notifications.error).toHaveText('Failed to load account: Database unavailable');
      await expect(app.notifications.errors).toHaveCount(3);
    },
  );
});
