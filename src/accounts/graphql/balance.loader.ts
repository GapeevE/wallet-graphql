import { Injectable, Scope } from "@nestjs/common";
import DataLoader from "dataloader";
import type { AccountBalance } from "../application/accounts.dto.js";
import { TransactionsService } from "../../transactions/application/transactions.service.js";

@Injectable({ scope: Scope.REQUEST })
export class AccountBalanceLoader {
    private readonly loader: DataLoader<number, AccountBalance>;

    constructor(
        private readonly transactions: TransactionsService
    ) {
        this.loader = new DataLoader<number, AccountBalance>(
            (ids) => this.batchLoad(ids)
        )
    }

    load(accountId: number): Promise<AccountBalance> {
        return this.loader.load(accountId)
    }

    private async batchLoad(
        ids: readonly number[],
    ): Promise<(AccountBalance | Error)[]> {
        const balances = await this.transactions.getBalances([...ids]);            
        return ids.map(id =>
            balances.get(id) ?? new Error(`Account ${id} not found`) 
        )
    }
}