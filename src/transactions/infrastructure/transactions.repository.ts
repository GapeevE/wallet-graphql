import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { Prisma, TransactionStatus } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { TransactionPage, TransactionPageRequest, TransactionRecord } from '../application/transactions.dto.js';
import {
  TransactionsRepository,
  type TransactionWriter,
} from '../application/transactions.repository.js';
import type { AccountBalance } from '../../accounts/application/accounts.dto.js';

const MAX_ATTEMPTS = 3;

interface AccountBalanceRow extends AccountBalance {
  accountId: number;
}

interface TransactionPageRow extends TransactionRecord {
  requestIndex: number;
}

@Injectable()
export class PrismaTransactionsRepository extends TransactionsRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  listForAccounts(ids: number[]): Promise<TransactionRecord[]> {
    return this.findEntries(this.prisma, ids);
  }

  async listPages(
    requests: readonly TransactionPageRequest[],
  ): Promise<TransactionPage[]> {
    if (requests.length === 0) return [];

    const values = requests.map((request, index) => Prisma.sql`(
      ${index}::int,
      ${request.accountId}::int,
      ${request.first}::int,
      ${request.after?.createdAt ?? null}::timestamptz,
      ${request.after?.id ?? null}::int
    )`);

    const rows = await this.prisma.$queryRaw<TransactionPageRow[]>`
      WITH requests(
        request_index,
        account_id,
        page_size,
        cursor_date,
        cursor_id
      ) AS (
        VALUES ${Prisma.join(values)}
      )

      SELECT
        r.request_index AS "requestIndex",
        page.id,
        page.account_from AS "accountFromId",
        page.account_to AS "accountToId",
        page.amount,
        page.status,
        page.parent_id AS "parentId",
        page.created_at AS "createdAt"

      FROM requests AS r

      CROSS JOIN LATERAL (
        SELECT
          t.id,
          t.account_from,
          t.account_to,
          t.amount,
          t.status,
          t.parent_id,
          t.created_at

        FROM transactions AS t

        WHERE (
          t.account_from = r.account_id
          OR t.account_to = r.account_id
        )
        AND (
          r.cursor_date IS NULL
          OR (t.created_at, t.id) < (r.cursor_date, r.cursor_id)
        )

        ORDER BY t.created_at DESC, t.id DESC
        LIMIT r.page_size + 1
      ) AS page

      ORDER BY
        r.request_index ASC,
        page.created_at DESC,
        page.id DESC
    `;

    const groups: TransactionRecord[][] = requests.map(() => []);

    for (const { requestIndex, ...transaction } of rows) {
      groups[requestIndex].push(transaction);
    }

    return requests.map(({ first }, index) => {
      const entries = groups[index];

      return {
        nodes: entries.slice(0, first),
        hasNextPage: entries.length > first,
      };
    });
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
