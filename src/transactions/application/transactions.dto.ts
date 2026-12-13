export const TransactionStatus = {
  HELD: 'HELD',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
} as const;

export type TransactionStatus = (typeof TransactionStatus)[keyof typeof TransactionStatus];

export interface TransactionRecord {
    id: number;
    accountFromId: number | null;
    accountToId: number | null;
    amount: number;
    status: TransactionStatus;
    parentId: number | null;
    createdAt: Date;
}

export type NewTransaction = Pick<
    TransactionRecord,
    'accountFromId' | 'accountToId' | 'amount' | 'createdAt'
>;

export interface TransactionPosition {
  createdAt: Date;
  id: number;
}

export interface TransactionPageRequest {
  accountId: number;
  first: number;
  after: TransactionPosition | null;
}

export interface TransactionPage {
  nodes: TransactionRecord[];
  hasNextPage: boolean;
}

export interface AccountAmountCommand {
  accountId: number;
  amount: number;
}

export interface TransferCommand {
  fromAccountId: number;
  toAccountId: number;
  amount: number;
}
