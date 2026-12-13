import type { Prisma } from '../../generated/prisma/client.js';

export interface AccountRecord {
  id: number;
  currency: string;
}

export interface AccountBalance {
  balance: Prisma.Decimal
  available: Prisma.Decimal
}
