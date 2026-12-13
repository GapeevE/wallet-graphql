import { Injectable, Scope } from '@nestjs/common';
import DataLoader from 'dataloader';
import type { TransactionRecord } from '../../transactions/application/transactions.dto.js';
import { TransactionsService } from '../../transactions/application/transactions.service.js';

@Injectable({ scope: Scope.REQUEST })
export class AccountTransactionsLoader {
    private readonly loader: DataLoader<number, TransactionRecord[]>;

    constructor(
        private readonly transactions: TransactionsService,
    ) {
        this.loader = new DataLoader<number, TransactionRecord[]>(
            (ids) => this.batchLoad(ids)
        )
    }

    load(accountId: number): Promise<TransactionRecord[]> {
        return this.loader.load(accountId)
    }

    private async batchLoad(
        ids: readonly number[],
    ): Promise<TransactionRecord[][]> {
        const transactions = await this.transactions.listForAccounts([...ids])

        const byAccount = new Map<number, TransactionRecord[]>(
            ids.map((id) => [id, []]),
        );

        for (const t of transactions) {
            const { accountFromId, accountToId } = t;
            if (accountFromId !== null) byAccount.get(accountFromId)?.push(t);
            if (accountToId !== null && accountToId !== accountFromId) {
                byAccount.get(accountToId)?.push(t);
            }
        }

        return ids.map(id => byAccount.get(id) ?? []);
    }
}