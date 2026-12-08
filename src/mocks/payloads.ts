import type { Statistics, Transaction } from '@api/schemas/financial.ts';
import type { User } from '@api/schemas/user.ts';

// Fixed values on purpose: mocked and visual tests must render the same screen on every run.
const created = '2026-06-01T08:00:00.000Z';

export const mockUser: User = {
  id: 4242,
  email: 'mock.farmer@rolnopol.test',
  displayedName: 'Mock Farmer',
  isActive: true,
  lastLogin: null,
};

export const mockSession = { ...mockUser, token: 'mocked-session' };

export function account(balance: number) {
  return {
    account: {
      id: 1,
      userId: mockUser.id,
      balance,
      currency: 'ROL' as const,
      createdAt: created,
      updatedAt: created,
      transactions: [],
    },
  };
}

export function statistics(values: Partial<Statistics>) {
  return {
    statistics: {
      currentBalance: 0,
      totalIncome: 0,
      totalExpenses: 0,
      totalTransferred: 0,
      transactionCount: 0,
      categories: {},
      monthlyStats: {},
      ...values,
    },
  };
}

let nextId = 1;

export function transaction(
  values: Pick<Transaction, 'type' | 'amount' | 'description' | 'balanceAfter'>,
): Transaction {
  const sign = values.type === 'income' ? -1 : 1;
  return {
    id: nextId++,
    category: values.type === 'income' ? 'sales' : 'feed',
    referenceId: null,
    timestamp: created,
    balanceBefore: Math.round((values.balanceAfter + sign * values.amount) * 100) / 100,
    ...values,
  };
}

export function transactions(list: Transaction[]) {
  return { transactions: list, total: list.length, limit: 20, offset: 0, hasMore: false };
}
