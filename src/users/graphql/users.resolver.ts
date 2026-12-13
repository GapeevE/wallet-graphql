import { Parent, ResolveField, Resolver, Query, Args } from '@nestjs/graphql';
import { AccountType } from '../../accounts/graphql/account.type.js';
import type { AccountRecord } from '../../accounts/application/accounts.dto.js';
import type { MonthlyStatsView, UserRecord } from '../application/users.dto.js';
import { MonthlyStatsType, UserType } from './user.type.js';
import { UserByNameArgs } from '../application/users.dto.js';
import { UsersService } from '../application/users.service.js';

@Resolver(() => UserType)
export class UsersResolver {
  constructor(private readonly users: UsersService) {}
  
  @Query(() => UserType, { nullable: true })
  user(@Args() args: UserByNameArgs): Promise<UserRecord | null> {
    return this.users.findByName(args);
  }

  @ResolveField(() => [AccountType])
  accounts(@Parent() user: UserRecord): Promise<AccountRecord[]> {
    return this.users.getAccounts(user.id);
  }

  @ResolveField(() => [MonthlyStatsType])
  monthlyStats(@Parent() user: UserRecord): Promise<MonthlyStatsView[]> {
    return this.users.getMonthlyStats(user.id);
  }
}

