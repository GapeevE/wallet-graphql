import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { UserRecord } from '../application/users.dto.js';
import { UsersRepository } from '../application/users.repository.js';

@Injectable()
export class PrismaUsersRepository extends UsersRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findByName(name: string): Promise<UserRecord[]> {
    return this.prisma.user.findMany({ where: { name }, take: 2 });
  }
}
