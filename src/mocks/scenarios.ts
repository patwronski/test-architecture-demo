import { accountResponse, statisticsResponse, transactionPage } from '@api/schemas/financial.ts';
import { user } from '@api/schemas/user.ts';
import type { ApiMocker } from './api-mocker.ts';
import { account, mockSession, mockUser, statistics, transaction, transactions } from './payloads.ts';

export async function signedInFarmer(mocks: ApiMocker, signIn: (session: typeof mockSession) => Promise<void>) {
  await mocks.respond('authorization', user, mockUser);
  await signIn(mockSession);
}

export async function farmWithHistory(mocks: ApiMocker) {
  const history = [
    transaction({ type: 'income', amount: 1500, description: 'Wheat harvest', balanceAfter: 1500 }),
    transaction({ type: 'expense', amount: 320.4, description: 'Seed order', balanceAfter: 1179.6 }),
    transaction({ type: 'expense', amount: 79.6, description: 'Tractor service', balanceAfter: 1100 }),
  ];
  await mocks.respond('financial/account', accountResponse, account(1100));
  await mocks.respond(
    'financial/stats',
    statisticsResponse,
    statistics({ currentBalance: 1100, totalIncome: 1500, totalExpenses: 400, transactionCount: 3 }),
  );
  await mocks.respond('financial/transactions', transactionPage, transactions(history));
}
