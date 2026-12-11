import { Injectable } from "@nestjs/common";
import { UsersRepository } from "./users.repository.js";
import { CreateUserDto, RequestQueryParamsUsersDto, UpdateUserDto, UserResponseDto } from "./users.dto.js";

@Injectable()
export class UsersService {
    constructor(
        private readonly usersRepository: UsersRepository
    ) {}

    findAll(data?: RequestQueryParamsUsersDto): Promise<UserResponseDto[]> {
        return this.usersRepository.findAll(data);
    }

    findOne(id: number): Promise<UserResponseDto | null> {
        return this.usersRepository.findOne(id);
    }

    create(data: CreateUserDto): Promise<UserResponseDto> {
        return this.usersRepository.create(data);
    }

    update(id: number, data: UpdateUserDto): Promise<UserResponseDto> {
        return this.usersRepository.update(id, data);
    }

    delete(id: number): Promise<void> {
        return this.usersRepository.delete(id);
    }
}