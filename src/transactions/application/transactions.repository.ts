import type { AccountRecord, AccountBalance } from '../../accounts/application/accounts.dto.js';
import type { NewTransaction, TransactionPage, TransactionPageRequest, TransactionRecord } from './transactions.dto.js';

export interface TransactionWriter {
  findAccounts(ids: number[]): Promise<AccountRecord[]>;
  getBalance(accountId: number): Promise<AccountBalance>;
  createCompleted(data: NewTransaction): Promise<TransactionRecord>;
}

export abstract class TransactionsRepository {
  abstract listForAccounts(
    ids: number[],
  ): Promise<TransactionRecord[]>;

  abstract getBalances(
    ids: number[],
  ): Promise<Map<number, AccountBalance>>;

  abstract write(
    operation: (writer: TransactionWriter) => Promise<TransactionRecord>,
  ): Promise<TransactionRecord>;

  abstract listPages(
    request: readonly TransactionPageRequest[],
  ): Promise<TransactionPage[]>
}
