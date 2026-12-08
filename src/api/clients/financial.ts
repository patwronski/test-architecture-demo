import type { Http } from '../http.ts';
import { accountResponse, statisticsResponse, transactionResponse } from '../schemas/financial.ts';

export type NewTransaction = {
  type: 'income' | 'expense';
  amount: number | string;
  description: string;
  category?: string;
  cardNumber?: string;
  cvv?: string;
};

export class FinancialApi {
  constructor(private readonly http: Http) {}

  account() {
    return this.http.get('financial/account', accountResponse);
  }

  statistics() {
    return this.http.get('financial/stats', statisticsResponse);
  }

  addTransaction(transaction: NewTransaction) {
    return this.http.post('financial/transactions', transactionResponse, transaction);
  }
}
