import { IGroupRepository } from '../../interfaces/repositories/IGroupRepository';
import { GroupState } from '../../types/models';
import { NotFoundError } from '../../utils/errors';

/**
 * Implementación in-memory de IGroupRepository
 */
export class InMemoryGroupRepository implements IGroupRepository {
  private groups: Map<string, GroupState> = new Map();
  private idCounter = 1;

  async upsert(groupState: Omit<GroupState, 'id'>): Promise<GroupState> {
    // Buscar si ya existe por role
    const existing = Array.from(this.groups.values()).find(g => g.role === groupState.role);

    if (existing) {
      // Actualizar existente
      const updated: GroupState = {
        ...existing,
        merkleRoot: groupState.merkleRoot,
        depth: groupState.depth,
        updatedAt: groupState.updatedAt
      };
      this.groups.set(existing.id, updated);
      return updated;
    }

    // Crear nuevo
    const id = `group-${this.idCounter++}`;
    const newGroup: GroupState = {
      id,
      ...groupState
    };
    this.groups.set(id, newGroup);
    return newGroup;
  }

  async findByRole(role: string): Promise<GroupState | null> {
    return Array.from(this.groups.values()).find(g => g.role === role) || null;
  }

  async findAll(): Promise<GroupState[]> {
    return Array.from(this.groups.values());
  }

  async delete(role: string): Promise<void> {
    const group = Array.from(this.groups.entries()).find(([_, g]) => g.role === role);
    if (!group) {
      throw new NotFoundError('Group', role);
    }
    this.groups.delete(group[0]);
  }

  // Helper methods para testing
  clear(): void {
    this.groups.clear();
    this.idCounter = 1;
  }

  getAll(): GroupState[] {
    return Array.from(this.groups.values());
  }
}
