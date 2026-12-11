import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CreateUserDto, RequestQueryParamsUsersDto, UpdateUserDto, UserResponseDto } from "../application/users.dto.js";
import { UsersRepository } from "../application/users.repository.js";

@Injectable() 
export class PrismaUsersRepository implements UsersRepository {
    constructor(
        private readonly prisma: PrismaService
    ) {}

    async findAll(data?: RequestQueryParamsUsersDto): Promise<UserResponseDto[]> {
        const { search, ids } = data || {};

        return this.prisma.user.findMany({
            where: {
                name: {
                    contains: search
                },
                id: {
                    in: ids
                }
            }
        })
    }

    async findOne(id: number): Promise<UserResponseDto | null> {
        return this.prisma.user.findUnique({
            where: {
                id
            }
        })
    }

    async create(data: CreateUserDto): Promise<UserResponseDto> {
        return this.prisma.user.create({
            data
        })
    }

    async update(id: number, data: UpdateUserDto): Promise<UserResponseDto> {
        return this.prisma.user.update({
            where: {
                id
            },
            data
        })
    }

    async delete(id: number): Promise<void> {
        await this.prisma.user.delete({
            where: {
                id
            }
        })
    }
}