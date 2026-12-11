import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module.js";
import { UsersResolver } from "./graphql/users.resolver.js";
import { UsersService } from "./application/users.service.js";
import { PrismaUsersRepository } from "./infrastructure/users.repository.js";
import { UsersRepository } from "./application/users.repository.js";

@Module({
    imports: [PrismaModule],
    controllers: [],
    providers: [
        UsersResolver,
        UsersService,
        {
            provide: UsersRepository,
            useClass: PrismaUsersRepository
        }
    ],
    exports: []
})
export class UsersModule {}