import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { Prisma, TransactionStatus } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { TransactionRecord } from '../application/transactions.dto.js';
import {
  TransactionsRepository,
  type TransactionWriter,
} from '../application/transactions.repository.js';
import type { AccountBalance } from '../../accounts/application/accounts.dto.js';

const MAX_ATTEMPTS = 3;

interface AccountBalanceRow extends AccountBalance {
  accountId: number;
}

@Injectable()
export class PrismaTransactionsRepository extends TransactionsRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  listForAccounts(ids: number[]): Promise<TransactionRecord[]> {
    return this.findEntries(this.prisma, ids);
  }

  async write(
    operation: (writer: TransactionWriter) => Promise<TransactionRecord>,
  ): Promise<TransactionRecord> {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      try {
        return await this.prisma.$transaction(
          (tx) => operation({
            findAccounts: (ids) => tx.account.findMany({
              where: { id: { in: ids } },
              select: { id: true, currency: true },
            }),
            getBalance: (accountId) => this.getBalance(tx, accountId),
            createCompleted: (data) => tx.transaction.create({
              data: { ...data, status: TransactionStatus.COMPLETED },
            }),
          }),
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
        );
      } catch (error) {
        if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2034') {
          throw error;
        }
      }
    }

    throw new ServiceUnavailableException('Concurrent transactions. Try again.');
  }
  
  private async getBalance(
    client: Pick<Prisma.TransactionClient, '$queryRaw'>,
    accountId: number,
  ): Promise<AccountBalance> {
    const balances = await this.findBalances(client, [accountId]);

    const balance = balances.get(accountId);

    if (!balance) {
      throw new NotFoundException('Account not found');
    }

    return balance;
  }

  getBalances(
    ids: number[]
  ): Promise<Map<number, AccountBalance>> {
    return this.findBalances(this.prisma, ids)
  }

  private findEntries(
    client: Pick<Prisma.TransactionClient, 'transaction'>,
    ids: number[],
  ): Promise<TransactionRecord[]> {
    if (ids.length === 0) return Promise.resolve([]);

    return client.transaction.findMany({
      where: {
        OR: [
          { accountFromId: { in: ids } },
          { accountToId: { in: ids } },
        ],
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });
  }

  private async findBalances(
    client: Pick<Prisma.TransactionClient, '$queryRaw'>,
    ids: number[],
  ): Promise<Map<number, AccountBalance>> {
    if (ids.length === 0) {
      return new Map<number, AccountBalance>();
    }
    const rows = await client.$queryRaw<AccountBalanceRow[]>`
    WITH totals AS (
      SELECT 
        a.id AS "accountId",
        COALESCE(
          SUM(t.amount::text::numeric) FILTER (
            WHERE t.account_to = a.id
            AND t.status = ${TransactionStatus.COMPLETED}::transaction_status
          ),
          0
        ) AS income,
        COALESCE(
          SUM(t.amount::text::numeric) FILTER (
            WHERE t.account_from = a.id
            AND t.status = ${TransactionStatus.COMPLETED}::transaction_status
          ),
          0
        ) AS expense,
        COALESCE(
          SUM(t.amount::text::numeric) FILTER (
            WHERE t.account_from = a.id
            AND t.status = ${TransactionStatus.HELD}::transaction_status
            AND NOT EXISTS (
              SELECT 1
              FROM transactions AS child 
              WHERE child.parent_id = t.id
                AND child.account_from = t.account_from
                AND child.status IN (
                  ${TransactionStatus.COMPLETED}::transaction_status, 
                  ${TransactionStatus.FAILED}::transaction_status
                )
            )
          ),
          0
        ) AS held
      FROM accounts AS a
      LEFT JOIN transactions AS t
        ON t.account_from = a.id
        OR t.account_to = a.id
      WHERE a.id IN (${Prisma.join(ids)})
      GROUP BY a.id
    )

    SELECT 
      "accountId",
      (income - expense) AS balance,
      (income - expense - held) AS available
    FROM totals
    `;
    return new Map(
      rows.map(({accountId, balance, available}) => [accountId, { balance, available}])
    )
  }
}
