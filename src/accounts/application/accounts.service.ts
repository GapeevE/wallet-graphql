import { Injectable } from '@nestjs/common';
import type { AccountRecord } from './accounts.dto.js';
import { AccountsRepository } from './accounts.repository.js';

@Injectable()
export class AccountsService {
  constructor(
    private readonly repository: AccountsRepository,
  ) {}

  listForUser(
    userId: number,
    accountId?: number,
  ): Promise<AccountRecord[]> {
    return this.repository.listForUser(userId, accountId);
  }
}