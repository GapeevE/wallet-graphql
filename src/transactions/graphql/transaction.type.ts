import { ArgsType, Field, Float, GraphQLISODateTime, InputType, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { AccountAmountCommand, TransactionStatus, TransferCommand } from '../application/transactions.dto.js';

registerEnumType(TransactionStatus, { name: 'TransactionStatus' });
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

@ObjectType('AccountTransaction')
export class AccountTransactionType {
    @Field(() => Int)
    id!: number;

    @Field(() => Float)
    amount!: number;

    @Field(() => GraphQLISODateTime)
    createdAt!: Date;

    @Field(() => TransactionStatus)
    status!: TransactionStatus;
}

@ObjectType('Transaction')
export class TransactionType extends AccountTransactionType {
    @Field(() => Int, { nullable: true })
    accountFromId!: number | null;

    @Field(() => Int, { nullable: true })
    accountToId!: number | null;
}

@ArgsType()
export class TransactionPageArgs {
    @Field(() => Int, { defaultValue: DEFAULT_PAGE_SIZE })
    first!: number;

    @Field(() => String, { nullable: true })
    after?: string | null;
}

@ObjectType('PageInfo')
export class PageInfoType {
    @Field(() => Boolean)
    hasNextPage!: boolean;

    @Field(() => String, { nullable: true })
    endCursor!: string | null;
}

@ObjectType('TransactionPage')
export class TransactionPageType {
    @Field(() => [AccountTransactionType])
    nodes!: AccountTransactionType[];

    @Field(() => PageInfoType)
    pageInfo!: PageInfoType;
}

@InputType()
export class AccountAmountInput implements AccountAmountCommand {
    @Field(() => Int)
    accountId!: number;

    @Field(() => Float)
    amount!: number;
}

@InputType()
export class TransferInput implements TransferCommand {
    @Field(() => Int)
    fromAccountId!: number;

    @Field(() => Int)
    toAccountId!: number;

    @Field(() => Float)
    amount!: number;
}
