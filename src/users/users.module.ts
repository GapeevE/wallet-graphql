import { Module } from '@nestjs/common';
import { AccountsModule } from '../accounts/accounts.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { TransactionsModule } from '../transactions/transactions.module.js';
import { PrismaUsersRepository } from './infrastructure/users.repository.js';
import { UsersResolver } from './graphql/users.resolver.js';
import { UsersRepository } from './application/users.repository.js';
import { UsersService } from './application/users.service.js';

@Module({
  imports: [PrismaModule, AccountsModule, TransactionsModule],
  providers: [
    { provide: UsersRepository, useClass: PrismaUsersRepository },
    UsersService,
    UsersResolver,
  ],
  exports: [UsersService],
})
export class UsersModule {}