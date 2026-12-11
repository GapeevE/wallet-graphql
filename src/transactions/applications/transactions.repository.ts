import { TransactionResponseDto } from "./transactions.dto.js";

export abstract class TransactionsRepository {
    abstract findOne(id: number): Promise<TransactionResponseDto | null>;
    abstract findAll(): Promise<TransactionResponseDto[]>;
}