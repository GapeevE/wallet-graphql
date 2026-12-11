import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module.js";
import { PrismaTransactionsRepository } from "./infrastructure/transactions.repository.js";
import { TransactionsRepository } from "./applications/transactions.repository.js";
import { TransactionsResolver } from "./graphql/transactions.resolver.js";
import { TransactionsService } from "./applications/transactions.service.js";

@Module({
    imports: [PrismaModule],
    controllers: [],
    providers: [
        TransactionsService,
        TransactionsResolver,
        {
            provide: TransactionsRepository,
            useClass: PrismaTransactionsRepository
        }
    ],
})
export class TransactionsModule {}