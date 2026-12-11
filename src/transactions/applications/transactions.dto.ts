import { TransactionStatus } from "../../generated/prisma/enums.js";

export type TransactionResponseDto = {
    id: number;
    accountFromId: number | null;
    accountToId: number | null;
    amount: number;
    status: TransactionStatus;
    createdAt: Date;
    parentId: number | null;
}