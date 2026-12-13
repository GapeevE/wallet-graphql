import {
  Args,
  Int,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';

import { AccountType } from '../../accounts/graphql/account.type.js';
import type { AccountRecord } from '../../accounts/application/accounts.dto.js';

import type {
  MonthlyStatsView,
  UserRecord,
} from '../application/users.dto.js';

import { UsersService } from '../application/users.service.js';
import { MonthlyStatsType, UserType } from './user.type.js';
import { AccountsService } from '../../accounts/application/accounts.service.js';

@Resolver(() => UserType)
export class UsersResolver {
  constructor(
    private readonly users: UsersService,
    private readonly accountsService: AccountsService
  ) {}

  @Query(() => UserType, { nullable: true })
  user(
    @Args('name', { type: () => String }) name: string,
  ): Promise<UserRecord | null> {
    return this.users.findByName(name);
  }

  @ResolveField(() => [AccountType])
  accounts(
    @Parent() user: UserRecord,
    @Args('id', { type: () => Int, nullable: true })
    accountId?: number | null,
  ): Promise<AccountRecord[]> {
    return this.accountsService.listForUser(user.id, accountId ?? undefined);
  }

  @ResolveField(() => [MonthlyStatsType])
  monthlyStats(
    @Parent() user: UserRecord,
  ): Promise<MonthlyStatsView[]> {
    return this.users.getMonthlyStats(user.id);
  }
}