import { Args, Query, Resolver, Int } from "@nestjs/graphql";
import { Transaction } from "./transaction.type.js";
import { TransactionsService } from "../applications/transactions.service.js";
import { TransactionResponseDto } from "../applications/transactions.dto.js";

@Resolver(() => Transaction)
export class TransactionsResolver {
    constructor(
        private readonly transactionsService: TransactionsService
    ) {}

    @Query(() => Transaction, { nullable: true })
    async getTransaction(
        @Args('id', { type: () => Int }) id: number
    ): Promise<TransactionResponseDto | null> {
        return this.transactionsService.findOne(id);
    }

    @Query(() => [Transaction])
    async getTransactions(): Promise<TransactionResponseDto[]> {
        return this.transactionsService.findAll();
    }
}