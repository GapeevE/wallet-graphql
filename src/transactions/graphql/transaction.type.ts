import { Field, Float, GraphQLISODateTime, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { TransactionStatus } from '../../generated/prisma/enums.js';

registerEnumType(TransactionStatus, { name: 'TransactionStatus' });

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
