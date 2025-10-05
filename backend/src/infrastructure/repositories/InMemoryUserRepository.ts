import { IUserRepository } from '../../interfaces/repositories/IUserRepository';
import { UserShell } from '../../types/models';
import { NotFoundError } from '../../utils/errors';

/**
 * Implementación in-memory de IUserRepository
 * Para testing y desarrollo sin DB
 */
export class InMemoryUserRepository implements IUserRepository {
  private users: Map<string, UserShell> = new Map();
  private idCounter = 1;

  async create(user: Omit<UserShell, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserShell> {
    const id = `user-${this.idCounter++}`;
    const now = new Date();

    const newUser: UserShell = {
      id,
      ...user,
      createdAt: now,
      updatedAt: now
    };

    this.users.set(id, newUser);
    return newUser;
  }

  async findById(id: string): Promise<UserShell | null> {
    return this.users.get(id) || null;
  }

  async findByStatus(status: UserShell['status']): Promise<UserShell[]> {
    return Array.from(this.users.values()).filter(u => u.status === status);
  }

  async updateStatus(id: string, status: UserShell['status']): Promise<UserShell> {
    const user = this.users.get(id);
    if (!user) {
      throw new NotFoundError('User', id);
    }

    const updated = {
      ...user,
      status,
      updatedAt: new Date()
    };

    this.users.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<void> {
    if (!this.users.has(id)) {
      throw new NotFoundError('User', id);
    }
    this.users.delete(id);
  }

  // Helper methods para testing
  clear(): void {
    this.users.clear();
    this.idCounter = 1;
  }

  getAll(): UserShell[] {
    return Array.from(this.users.values());
  }
}
