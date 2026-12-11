import { Injectable } from "@nestjs/common";
import { TransactionsRepository } from "./transactions.repository.js";
import { TransactionResponseDto } from "./transactions.dto.js";

@Injectable()
export class TransactionsService {
    constructor(
        private readonly transactionsRepository: TransactionsRepository
    ) {}

    async findOne(id: number): Promise<TransactionResponseDto | null> {
        return this.transactionsRepository.findOne(id);
    }

    async findAll(): Promise<TransactionResponseDto[]> {
        return this.transactionsRepository.findAll();
    }
}