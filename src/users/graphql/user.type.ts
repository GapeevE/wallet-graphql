import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { AccountType } from '../../accounts/graphql/account.type.js';

@ObjectType('MonthlyStats')
export class MonthlyStatsType {
    @Field(() => String)
    month!: string;

    @Field(() => String)
    currency!: string;

    @Field(() => Float)
    income!: number;

    @Field(() => Float)
    expense!: number;

    @Field(() => Int)
    count!: number;
}

@ObjectType('User')
export class UserType {
    @Field(() => String)
    name!: string;

    @Field(() => [AccountType])
    accounts!: AccountType[];

    @Field(() => [MonthlyStatsType])
    monthlyStats!: MonthlyStatsType[];
}
