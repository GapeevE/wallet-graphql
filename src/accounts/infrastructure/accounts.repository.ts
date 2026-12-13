import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { AccountRecord } from '../application/accounts.dto.js';
import { AccountsRepository } from '../application/accounts.repository.js';

@Injectable()
export class PrismaAccountsRepository extends AccountsRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  listForUser(
    userId: number,
    accountId?: number,
  ): Promise<AccountRecord[]> {
    return this.prisma.account.findMany({
      where: {
        userId,
        ...(accountId !== undefined && { id: accountId }),
      },
      select: {
        id: true,
        currency: true,
      },
      orderBy: {
        id: 'asc',
      },
    });
  }
}