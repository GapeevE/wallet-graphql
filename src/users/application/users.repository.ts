import type { UserRecord } from './users.dto.js';

export abstract class UsersRepository {
  abstract findByName(name: string): Promise<UserRecord[]>;
}
