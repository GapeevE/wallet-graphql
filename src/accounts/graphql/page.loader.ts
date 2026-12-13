import { Injectable, Scope } from '@nestjs/common';
import DataLoader from 'dataloader';
import type {
  TransactionPage,
  TransactionPageRequest,
} from '../../transactions/application/transactions.dto.js';
import { TransactionsService } from '../../transactions/application/transactions.service.js';

@Injectable({ scope: Scope.REQUEST })
export class TransactionPageLoader {
  private readonly loader: DataLoader<
    TransactionPageRequest,
    TransactionPage,
    string
  >;

  constructor(
    private readonly transactions: TransactionsService,
  ) {
    this.loader = new DataLoader<
      TransactionPageRequest,
      TransactionPage,
      string
    >(
      (requests) => this.transactions.listPages(requests),
      {
        cacheKeyFn: (request) => JSON.stringify([
          request.accountId,
          request.first,
          request.after?.createdAt.toISOString() ?? null,
          request.after?.id ?? null,
        ]),
      },
    );
  }

  load(request: TransactionPageRequest): Promise<TransactionPage> {
    return this.loader.load(request);
  }
}