import type {
  TransactionRecord,
} from '../application/transactions.dto.js';

import type {
  AccountTransactionType,
} from './transaction.type.js';

export function toAccountTransaction(
  transaction: TransactionRecord,
  accountId: number,
): AccountTransactionType {
  const {
    id,
    accountFromId,
    accountToId,
    amount,
    createdAt,
    status,
  } = transaction;

  const isOutgoing = accountFromId === accountId;
  const isIncoming = accountToId === accountId;

  if (!isOutgoing && !isIncoming) {
    throw new Error('Transaction does not belong to account');
  }

  return {
    id,
    amount: isOutgoing && isIncoming
      ? 0
      : isOutgoing
        ? -amount
        : amount,
    createdAt,
    status,
  };
}