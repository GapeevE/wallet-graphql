import { Float, Parent, ResolveField, Resolver } from "@nestjs/graphql";
import { AccountType } from "./account.type.js";
import { AccountTransactionsLoader } from "./transaction.loader.js";
import { AccountTransactionType } from "../../transactions/graphql/transaction.type.js";
import type { AccountRecord } from "../application/accounts.dto.js";
import type { TransactionRecord } from "../../transactions/application/transactions.dto.js";
import { AccountBalanceLoader } from "./balance.loader.js";

@Resolver(() => AccountType)
export class AccountsResolver {
  constructor(
    private readonly transactionsLoader: AccountTransactionsLoader,
    private readonly balanceLoader: AccountBalanceLoader
  ) {}

  @ResolveField(() => [AccountTransactionType])
  transactions(
    @Parent() account: AccountRecord,
  ): Promise<TransactionRecord[]> {
    return this.transactionsLoader.load(account.id);
  }

  @ResolveField(() => Float)
  async balance(
    @Parent() account: AccountRecord,
  ): Promise<number> {
    const { balance } = await this.balanceLoader.load(account.id);

    return balance.toNumber();
  }

  @ResolveField(() => Float)
  async available(
    @Parent() account: AccountRecord,
  ): Promise<number> {
    const { available } = await this.balanceLoader.load(account.id);

    return available.toNumber();
  }
}