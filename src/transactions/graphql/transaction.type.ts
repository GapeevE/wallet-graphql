import { Field, Float, GraphQLISODateTime, Int, ObjectType, registerEnumType } from "@nestjs/graphql";
import { TransactionStatus } from "../../generated/prisma/browser.js";

registerEnumType(TransactionStatus, {
    name: 'TransactionStatus'
})

@ObjectType()
export class Transaction {
    @Field()
    id!: number;

    @Field(() => Int, { nullable: true })
    accountFromId!: number | null;

    @Field(() => Int, { nullable: true })
    accountToId!: number | null;

    @Field(() => Float)
    amount!: number;

    @Field(() => TransactionStatus)
    status!: TransactionStatus;

    @Field(() => GraphQLISODateTime)
    createdAt!: Date;

    @Field(() => Int, { nullable: true })
    parentId!: number | null;
}