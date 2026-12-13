import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import type { AccountRecord } from '../../accounts/application/accounts.dto.js';
import { AccountsService } from '../../accounts/application/accounts.service.js';
import { TransactionStatus, type TransactionRecord } from '../../transactions/application/transactions.dto.js';
import { TransactionsService } from '../../transactions/application/transactions.service.js';
import type { MonthlyStatsView, UserByNameArgs, UserRecord } from './users.dto.js';
import { UsersRepository } from './users.repository.js';

interface MonthlyTotals {
  month: string;
  currency: string;
  income: Prisma.Decimal;
  expense: Prisma.Decimal;
  count: number;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly repository: UsersRepository,
    private readonly accounts: AccountsService,
    private readonly transactions: TransactionsService
  ) {}

  async findByName({ name }: UserByNameArgs): Promise<UserRecord | null> {
    const [user, duplicate] = await this.repository.findByName(name);
    if (!user) return null;
    if (duplicate) {
      throw new ConflictException('Several users have this name');
    }

    return user;
  }

  private async getUserEntries(userId: number): Promise<{
    accounts: AccountRecord[];
    transactions: TransactionRecord[];
  }> {
    const accounts = await this.accounts.listForUser(userId)
    const transactions = await this.transactions.listForAccounts(accounts.map((acc) => acc.id))
    return {
      accounts,
      transactions
    }
  }

  getAccounts(userId: number): Promise<AccountRecord[]> {
    return this.accounts.listForUser(userId)
  }

  async getMonthlyStats(
    userId: number
  ): Promise<MonthlyStatsView[]> {
    const { accounts, transactions } = await this.getUserEntries(userId)
    return this.monthlyStats(accounts, transactions)
  }

  private monthlyStats(
    accounts: AccountRecord[],
    transactions: TransactionRecord[],
  ): MonthlyStatsView[] {
    const currencies = new Map(accounts.map(({ id, currency }) => [id, currency]));
    const totals = new Map<string, MonthlyTotals>();

    for (const t of transactions) {
      if (t.status !== TransactionStatus.COMPLETED) continue;

      const month = t.createdAt.toISOString().slice(0, 7);
      const from = t.accountFromId === null
        ? undefined
        : currencies.get(t.accountFromId);
      const to = t.accountToId === null
        ? undefined
        : currencies.get(t.accountToId);

      for (const currency of new Set([from, to])) {
        if (currency === undefined) continue;
        const key = `${month}/${currency}`;
        let row = totals.get(key);
        if (!row) {
          row = {
            month,
            currency,
            income: new Prisma.Decimal(0),
            expense: new Prisma.Decimal(0),
            count: 0,
          };
          totals.set(key, row);
        }

        row.count += 1;
        if (from !== to && to === currency) row.income = row.income.plus(t.amount);
        if (from !== to && from === currency) row.expense = row.expense.plus(t.amount);
      }
    }

    return [...totals.values()]
      .sort((a, b) => b.month.localeCompare(a.month) || a.currency.localeCompare(b.currency))
      .map((row) => ({
        ...row,
        income: row.income.toNumber(),
        expense: row.expense.toNumber(),
      }));
  }
}
