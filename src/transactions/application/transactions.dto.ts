import { Field, Float, InputType, Int } from '@nestjs/graphql';

export const TransactionStatus = {
  HELD: 'HELD',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
} as const;

export type TransactionStatus = (typeof TransactionStatus)[keyof typeof TransactionStatus];

@InputType()
export class AccountAmountInput {
    @Field(() => Int)
    accountId!: number;

    @Field(() => Float)
    amount!: number;
}

@InputType()
export class TransferInput {
    @Field(() => Int)
    fromAccountId!: number;

    @Field(() => Int)
    toAccountId!: number;

    @Field(() => Float)
    amount!: number;
}

export interface TransactionRecord {
    id: number;
    accountFromId: number | null;
    accountToId: number | null;
    amount: number;
    status: TransactionStatus;
    parentId: number | null;
    createdAt: Date;
}

export type NewTransaction = Pick<
    TransactionRecord,
    'accountFromId' | 'accountToId' | 'amount' | 'createdAt'
>;

export interface TransactionPosition {
  createdAt: Date;
  id: number;
}

export interface TransactionPageRequest {
  accountId: number;
  first: number;
  after: TransactionPosition | null;
}

export interface TransactionPage {
  nodes: TransactionRecord[];
  hasNextPage: boolean;
}
