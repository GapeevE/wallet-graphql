import type { MonthlyStatsView, UserRecord } from './users.dto.js';

export abstract class UsersRepository {
  abstract findByName(name: string): Promise<UserRecord[]>;

  abstract getMonthlyStats(userId: number): Promise<MonthlyStatsView[]>
}
