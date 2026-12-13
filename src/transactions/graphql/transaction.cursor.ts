import { BadRequestException } from '@nestjs/common';
import type { TransactionPosition } from '../application/transactions.dto.js';

const CURSOR_VERSION = 1;
const MAX_CURSOR_LENGTH = 512;
const MAX_INT = 2_147_483_647;
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;
const INVALID_CURSOR_MESSAGE = 'Invalid transaction cursor';

interface TransactionCursorPayload {
  v: typeof CURSOR_VERSION;
  accountId: number;
  createdAt: string;
  id: number;
}

function isValidId(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value > 0 &&
    value <= MAX_INT
  );
}

function isValidDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;

  const date = new Date(value);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString() === value
  );
}

function isTransactionCursorPayload(
  value: unknown,
): value is TransactionCursorPayload {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  return (
    'v' in value &&
    value.v === CURSOR_VERSION &&
    'accountId' in value &&
    isValidId(value.accountId) &&
    'id' in value &&
    isValidId(value.id) &&
    'createdAt' in value &&
    isValidDate(value.createdAt)
  );
}

export function encodeTransactionCursor(
  accountId: number,
  position: TransactionPosition,
): string {
  const payload: TransactionCursorPayload = {
    v: CURSOR_VERSION,
    accountId,
    createdAt: position.createdAt.toISOString(),
    id: position.id,
  };

  return Buffer.from(JSON.stringify(payload), 'utf8')
    .toString('base64url');
}

export function decodeTransactionCursor(
  cursor: string,
  accountId: number,
): TransactionPosition {
  if (
    cursor.length > MAX_CURSOR_LENGTH ||
    !BASE64URL_PATTERN.test(cursor)
  ) {
    throw new BadRequestException(INVALID_CURSOR_MESSAGE);
  }

  const buffer = Buffer.from(cursor, 'base64url');

  if (buffer.toString('base64url') !== cursor) {
    throw new BadRequestException(INVALID_CURSOR_MESSAGE);
  }

  let payload: unknown;

  try {
    payload = JSON.parse(buffer.toString('utf8'));
  } catch {
    throw new BadRequestException(INVALID_CURSOR_MESSAGE);
  }

  if (
    !isTransactionCursorPayload(payload) ||
    payload.accountId !== accountId
  ) {
    throw new BadRequestException(INVALID_CURSOR_MESSAGE);
  }

  return {
    id: payload.id,
    createdAt: new Date(payload.createdAt),
  };
}