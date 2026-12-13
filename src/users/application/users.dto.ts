import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export class UserByNameArgs {
  @Field(() => String)
  name!: string;
}

export interface UserRecord {
  id: number;
  name: string;
}

export interface MonthlyStatsView {
  month: string;
  currency: string;
  income: number;
  expense: number;
  count: number;
}