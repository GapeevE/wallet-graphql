import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { AccountTransactionType, TransactionPageType } from '../../transactions/graphql/transaction.type.js';

@ObjectType('Account')
export class AccountType {
    @Field(() => Int)
    id!: number;

    @Field(() => String)
    currency!: string;

    @Field(() => Float)
    balance!: number;

    @Field(() => Float)
    available!: number;

    @Field(() => [AccountTransactionType])
    transactions!: AccountTransactionType[];

    @Field(() => TransactionPageType)
    transactionsPage!: TransactionPageType;
}
