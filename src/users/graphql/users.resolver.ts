import { Args, Int, Resolver, Query } from "@nestjs/graphql";
import { User } from "./user.type.js";
import { UsersService } from "../application/users.service.js";
import { UserResponseDto } from "../application/users.dto.js";

@Resolver((() => User))
export class UsersResolver {
    constructor(
        private readonly usersService: UsersService
    ) {}

    @Query(() => User, { name: 'user', nullable: true })
    async getUser(
        @Args('id', { type: () => Int }) id: number
    ): Promise<UserResponseDto | null> {
        return this.usersService.findOne(id)
    }

}