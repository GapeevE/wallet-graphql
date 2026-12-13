import { BadRequestException } from '@nestjs/common';
import {
  Args,
  Float,
  Parent,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { AccountType } from './account.type.js';
import { AccountTransactionsLoader } from './transaction.loader.js';
import { AccountBalanceLoader } from './balance.loader.js';
import { TransactionPageLoader } from './page.loader.js';
import type { AccountRecord } from '../application/accounts.dto.js';
import {
  AccountTransactionType,
  MAX_PAGE_SIZE,
  TransactionPageArgs,
  TransactionPageType,
} from '../../transactions/graphql/transaction.type.js';

import {
  decodeTransactionCursor,
  encodeTransactionCursor,
} from '../../transactions/graphql/transaction.cursor.js';
import { toAccountTransaction } from '../../transactions/graphql/transaction.mapper.js';

@Resolver(() => AccountType)
export class AccountsResolver {
  constructor(
    private readonly transactionsLoader: AccountTransactionsLoader,
    private readonly balanceLoader: AccountBalanceLoader,
    private readonly transactionPageLoader: TransactionPageLoader,
  ) {}

  @ResolveField(() => [AccountTransactionType])
  async transactions(
    @Parent() account: AccountRecord,
  ): Promise<AccountTransactionType[]> {
    const transactions = await this.transactionsLoader.load(account.id);
    return transactions.map(t => toAccountTransaction(t, account.id))
  }

  @ResolveField(() => TransactionPageType)
  async transactionsPage(
    @Parent() account: AccountRecord,
    @Args() args: TransactionPageArgs,
  ): Promise<TransactionPageType> {
    const { first, after } = args;

    if (first < 1 || first > MAX_PAGE_SIZE) {
      throw new BadRequestException(
        `First must be between 1 and ${MAX_PAGE_SIZE}`,
      );
    }

    const position = after == null
      ? null
      : decodeTransactionCursor(after, account.id);

    const page = await this.transactionPageLoader.load({
      accountId: account.id,
      first,
      after: position,
    });

    const last = page.nodes.at(-1);

    return {
      nodes: page.nodes.map(t => toAccountTransaction(t, account.id)),
      pageInfo: {
        hasNextPage: page.hasNextPage,
        endCursor: last
          ? encodeTransactionCursor(account.id, last)
          : null,
      },
    };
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