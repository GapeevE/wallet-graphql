import { Args, Mutation, Resolver } from '@nestjs/graphql';
import type {
  TransactionRecord,
} from '../application/transactions.dto.js';
import {
  AccountAmountInput,
  TransferInput,
  TransactionType
} from './transaction.type.js';
import { TransactionsService } from '../application/transactions.service.js';

@Resolver()
export class TransactionsResolver {
  constructor(private readonly transactions: TransactionsService) {}

  @Mutation(() => TransactionType)
  deposit(@Args('input') input: AccountAmountInput): Promise<TransactionRecord> {
    return this.transactions.deposit(input);
  }

  @Mutation(() => TransactionType)
  withdraw(@Args('input') input: AccountAmountInput): Promise<TransactionRecord> {
    return this.transactions.withdraw(input);
  }

  @Mutation(() => TransactionType)
  transfer(@Args('input') input: TransferInput): Promise<TransactionRecord> {
    return this.transactions.transfer(input);
  }
}
