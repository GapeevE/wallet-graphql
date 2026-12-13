import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AccountAmountCommand, TransactionPage, TransactionPageRequest, TransactionRecord, TransferCommand } from './transactions.dto.js';
import { TransactionsRepository } from './transactions.repository.js';
import type { AccountBalance } from '../../accounts/application/accounts.dto.js';

@Injectable()
export class TransactionsService {
  constructor(
    private readonly repository: TransactionsRepository,
  ) {}

  listForAccounts(ids: number[]): Promise<TransactionRecord[]> {
    return this.repository.listForAccounts(ids);
  }

  deposit({ accountId, amount }: AccountAmountCommand): Promise<TransactionRecord> {
    return this.move(null, accountId, amount);
  }

  withdraw({ accountId, amount }: AccountAmountCommand): Promise<TransactionRecord> {
    return this.move(accountId, null, amount);
  }

  transfer({ fromAccountId, toAccountId, amount }: TransferCommand): Promise<TransactionRecord> {
    return this.move(fromAccountId, toAccountId, amount);
  }

  listPages(
    requests: readonly TransactionPageRequest[],
  ): Promise<TransactionPage[]> {
    return this.repository.listPages(requests);
  }

  getBalances(
    ids: number[],
  ): Promise<Map<number, AccountBalance>> {
    return this.repository.getBalances(ids);
  }

  private async move(
    accountFromId: number | null,
    accountToId: number | null,
    amount: number,
  ): Promise<TransactionRecord> {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException('Amount must be finite and positive');
    }
    if (accountFromId === accountToId) {
      throw new BadRequestException('Source and destination must differ');
    }

    const ids = [accountFromId, accountToId].filter((id) => id !== null);
    return this.repository.write(async (writer) => {
      const accounts = await writer.findAccounts(ids);
      if (accounts.length !== ids.length) {
        throw new NotFoundException('Account not found');
      }
      if (accounts.length === 2 && accounts[0].currency !== accounts[1].currency) {
        throw new BadRequestException('Accounts must have the same currency');
      }
      if (accountFromId !== null) {
        const { available } = await writer.getBalance(accountFromId)
        if (available.lt(amount)) {
          throw new ConflictException('Insufficient available funds');
        }
      }

      return writer.createCompleted({ accountFromId, accountToId, amount, createdAt: new Date() });
    });
  }
}
