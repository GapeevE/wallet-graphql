import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { MonthlyStatsView, UserRecord } from '../application/users.dto.js';
import { UsersRepository } from '../application/users.repository.js';
import { Prisma, TransactionStatus } from '../../generated/prisma/client.js';

interface MonthlyStatsRow extends Omit<MonthlyStatsView, 'income' | 'expense'> {
  income: Prisma.Decimal;
  expense: Prisma.Decimal;
}

@Injectable()
export class PrismaUsersRepository extends UsersRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findByName(name: string): Promise<UserRecord[]> {
    return this.prisma.user.findMany({ where: { name }, take: 2 });
  }

  async getMonthlyStats(userId: number): Promise<MonthlyStatsView[]> {
    const rows = await this.prisma.$queryRaw<MonthlyStatsRow[]>`
      WITH user_accounts AS (
        SELECT id, currency
        FROM accounts
        WHERE user_id = ${userId}
      ),
      movements AS (
        SELECT
          TO_CHAR(t.created_at AT TIME ZONE 'UTC', 'YYYY-MM') AS month,
          a.currency AS currency,
          t.amount::text::numeric AS amount,
          COALESCE(BOOL_OR(t.account_to = a.id), FALSE) AS is_income,
          COALESCE(BOOL_OR(t.account_from = a.id), FALSE) AS is_expense
        FROM user_accounts AS a
        JOIN transactions AS t
          ON t.account_from = a.id
          OR t.account_to = a.id
        WHERE t.status = ${TransactionStatus.COMPLETED}::transaction_status
        GROUP BY t.id, t.created_at, t.amount, a.currency
      )

      SELECT
        month,
        currency,
        COALESCE(
          SUM(amount) FILTER (
            WHERE is_income AND NOT is_expense
          ), 0
        ) AS income,
        COALESCE(
          SUM(amount) FILTER (
            WHERE is_expense AND NOT is_income
          ), 0
        ) AS expense,
        COUNT(*)::int AS count
      FROM movements
      GROUP BY month, currency
      ORDER BY month DESC, currency ASC
    `

    return rows.map(row => ({
      ...row,
      income: row.income.toNumber(),
      expense: row.expense.toNumber()
    }))
  }
}
