import { INullifierRepository } from '../../interfaces/repositories/INullifierRepository';
import { Nullifier } from '../../types/models';

/**
 * Implementación in-memory de INullifierRepository
 */
export class InMemoryNullifierRepository implements INullifierRepository {
  private nullifiers: Map<string, Nullifier> = new Map();
  private idCounter = 1;

  async create(nullifier: Omit<Nullifier, 'id' | 'usedAt'>): Promise<Nullifier> {
    const id = `nullifier-${this.idCounter++}`;
    const now = new Date();

    const newNullifier: Nullifier = {
      id,
      ...nullifier,
      usedAt: now
    };

    // Usar hash+scope como key único
    const key = this.makeKey(nullifier.hash, nullifier.scope);
    this.nullifiers.set(key, newNullifier);
    return newNullifier;
  }

  async exists(hash: string, scope: string): Promise<boolean> {
    const key = this.makeKey(hash, scope);
    return this.nullifiers.has(key);
  }

  async findByHashAndScope(hash: string, scope: string): Promise<Nullifier | null> {
    const key = this.makeKey(hash, scope);
    return this.nullifiers.get(key) || null;
  }

  async findByScope(scope: string): Promise<Nullifier[]> {
    return Array.from(this.nullifiers.values()).filter(n => n.scope === scope);
  }

  async deleteOlderThan(date: Date): Promise<number> {
    let deleted = 0;
    for (const [key, nullifier] of this.nullifiers.entries()) {
      if (nullifier.usedAt < date) {
        this.nullifiers.delete(key);
        deleted++;
      }
    }
    return deleted;
  }

  // Helper methods
  private makeKey(hash: string, scope: string): string {
    return `${hash}:${scope}`;
  }

  clear(): void {
    this.nullifiers.clear();
    this.idCounter = 1;
  }

  getAll(): Nullifier[] {
    return Array.from(this.nullifiers.values());
  }
}
