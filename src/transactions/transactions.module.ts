import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { PrismaTransactionsRepository } from './infrastructure/transactions.repository.js';
import { TransactionsResolver } from './graphql/transactions.resolver.js';
import { TransactionsRepository } from './application/transactions.repository.js';
import { TransactionsService } from './application/transactions.service.js';

@Module({
  imports: [PrismaModule],
  providers: [
    { provide: TransactionsRepository, useClass: PrismaTransactionsRepository },
    TransactionsService,
    TransactionsResolver,
  ],
  exports: [TransactionsService],
})
export class TransactionsModule {}
