import { Injectable } from "@nestjs/common";
import { TransactionsRepository } from "../applications/transactions.repository.js";
import { TransactionResponseDto } from "../applications/transactions.dto.js";
import { PrismaService } from "../../prisma/prisma.service.js";

@Injectable()
export class PrismaTransactionsRepository implements TransactionsRepository {
    constructor(
        private readonly prisma: PrismaService
    ) {}

    async findOne(id: number): Promise<TransactionResponseDto | null> {
        return this.prisma.transaction.findUnique({
            where: { id },
        });
    }

    async findAll(): Promise<TransactionResponseDto[]> {
        return this.prisma.transaction.findMany();
    }
}