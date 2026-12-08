import type { NewTransaction } from '@api/clients/financial.ts';
import { expense, income } from '@data/factories.ts';
import { expect, test } from '@fixtures';

test.describe('financial account', () => {
  // Amounts are written out rather than computed: 150.25 - 50.1 is 100.15000000000001 in floating point,
  // and rounding money correctly is exactly what the API has to get right.
  test('income and expense move the balance by the exact amount', { tag: '@smoke' }, async ({ users }) => {
    const farmer = await users.create();

    const sale = await farmer.api.financial.addTransaction(income(150.25));
    expect(sale.status).toBe(201);
    expect(sale.data()).toMatchObject({ type: 'income', amount: 150.25, balanceBefore: 0, balanceAfter: 150.25 });

    const purchase = await farmer.api.financial.addTransaction(expense(50.1));
    expect(purchase.status).toBe(201);
    expect(purchase.data()).toMatchObject({ type: 'expense', balanceBefore: 150.25, balanceAfter: 100.15 });

    const account = await farmer.api.financial.account().data();
    expect(account.balance).toBe(100.15);
    expect(account.transactions.map((t) => t.type)).toEqual(['income', 'expense']);

    const statistics = await farmer.api.financial.statistics().data();
    expect(statistics).toMatchObject({
      currentBalance: 100.15,
      totalIncome: 150.25,
      totalExpenses: 50.1,
      transactionCount: 2,
    });
  });

  test('expense above the balance is rejected and the account stays untouched', async ({ users }) => {
    const farmer = await users.create({ balance: 40 });

    const response = await farmer.api.financial.addTransaction(expense(40.01));

    expect(response.status).toBe(400);
    expect(response.error).toBe('Insufficient funds: overdraft is not allowed');
    const account = await farmer.api.financial.account().data();
    expect(account.balance).toBe(40);
    expect(account.transactions).toHaveLength(1);
  });

  const invalidTransactions: { name: string; change: Partial<NewTransaction>; error: string }[] = [
    {
      name: 'amount with three decimals',
      change: { amount: '10.005' },
      error: 'Amount can have maximum 2 decimal places',
    },
    {
      name: 'income without card details',
      change: { cardNumber: undefined, cvv: undefined },
      error: 'Missing required fields: cardNumber, cvv',
    },
    { name: 'card failing the Luhn check', change: { cardNumber: '4111111111111112' }, error: 'Invalid card number' },
    { name: 'two digit CVV', change: { cvv: '12' }, error: 'Invalid CVV' },
    {
      name: 'description shorter than 3',
      change: { description: 'ok' },
      error: 'Description must be at least 3 characters long',
    },
  ];

  for (const { name, change, error } of invalidTransactions) {
    test(`transaction is rejected: ${name}`, async ({ users }) => {
      const farmer = await users.create();

      const response = await farmer.api.financial.addTransaction({ ...income(25), ...change });

      expect(response.status).toBe(400);
      expect(response.error).toBe(error);
      const account = await farmer.api.financial.account().data();
      expect(account.balance).toBe(0);
    });
  }
});
