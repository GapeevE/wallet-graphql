import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { PrismaAccountsRepository } from './infrastructure/accounts.repository.js';
import { AccountsRepository } from './application/accounts.repository.js';
import { AccountsService } from './application/accounts.service.js';
import { TransactionsModule } from '../transactions/transactions.module.js';
import { AccountsResolver } from './graphql/accounts.resolver.js';
import { AccountTransactionsLoader } from './graphql/transaction.loader.js';
import { AccountBalanceLoader } from './graphql/balance.loader.js';
import { TransactionPageLoader } from './graphql/page.loader.js';

@Module({
  imports: [PrismaModule, TransactionsModule],
  providers: [
    { provide: AccountsRepository, useClass: PrismaAccountsRepository },
    AccountsService,
    AccountsResolver,
    AccountTransactionsLoader,
    AccountBalanceLoader,
    TransactionPageLoader
  ],
  exports: [AccountsService],
})
export class AccountsModule {}
