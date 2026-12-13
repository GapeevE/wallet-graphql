import { ConflictException, Injectable } from '@nestjs/common';
import type { AccountRecord } from '../../accounts/application/accounts.dto.js';
import { AccountsService } from '../../accounts/application/accounts.service.js';
import type { MonthlyStatsView, UserByNameArgs, UserRecord } from './users.dto.js';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly repository: UsersRepository,
    private readonly accounts: AccountsService,
  ) {}

  async findByName({ name }: UserByNameArgs): Promise<UserRecord | null> {
    const [user, duplicate] = await this.repository.findByName(name);
    if (!user) return null;
    if (duplicate) {
      throw new ConflictException('Several users have this name');
    }

    return user;
  }

  getAccounts(
    userId: number,
    accountId?: number,
  ): Promise<AccountRecord[]> {
    return this.accounts.listForUser(userId, accountId);
  }

  getMonthlyStats(
    userId: number
  ): Promise<MonthlyStatsView[]> {
    return this.repository.getMonthlyStats(userId)
  }
}
