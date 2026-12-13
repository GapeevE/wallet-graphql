import { ConflictException, Injectable } from '@nestjs/common';
import type { MonthlyStatsView, UserRecord } from './users.dto.js';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly repository: UsersRepository,
  ) {}

  async findByName(name: string): Promise<UserRecord | null> {
    const [user, duplicate] = await this.repository.findByName(name);

    if (!user) return null;

    if (duplicate) {
      throw new ConflictException('Several users have this name');
    }

    return user;
  }

  getMonthlyStats(
    userId: number,
  ): Promise<MonthlyStatsView[]> {
    return this.repository.getMonthlyStats(userId);
  }
}