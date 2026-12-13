import type { AccountRecord } from './accounts.dto.js';

export abstract class AccountsRepository {
  abstract listForUser(
    userId: number,
    accountId?: number,
  ): Promise<AccountRecord[]>;
}