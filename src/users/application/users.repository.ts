import { CreateUserDto, RequestQueryParamsUsersDto, UpdateUserDto, UserResponseDto } from "./users.dto.js";

export abstract class UsersRepository {
    abstract findAll(data?: RequestQueryParamsUsersDto): Promise<UserResponseDto[]>;
    abstract findOne(id: number): Promise<UserResponseDto | null>;
    abstract create(data: CreateUserDto): Promise<UserResponseDto>;
    abstract update(id: number, data: UpdateUserDto): Promise<UserResponseDto>;
    abstract delete(id: number): Promise<void>;
}