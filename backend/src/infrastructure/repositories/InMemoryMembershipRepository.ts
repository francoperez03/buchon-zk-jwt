import { IMembershipRepository } from '../../interfaces/repositories/IMembershipRepository';
import { Membership } from '../../types/models';
import { NotFoundError } from '../../utils/errors';

/**
 * Implementación in-memory de IMembershipRepository
 */
export class InMemoryMembershipRepository implements IMembershipRepository {
  private memberships: Map<string, Membership> = new Map();
  private idCounter = 1;

  async create(membership: Omit<Membership, 'id' | 'addedAt'>): Promise<Membership> {
    const id = `membership-${this.idCounter++}`;
    const now = new Date();

    const newMembership: Membership = {
      id,
      ...membership,
      addedAt: now
    };

    this.memberships.set(id, newMembership);
    return newMembership;
  }

  async findById(id: string): Promise<Membership | null> {
    return this.memberships.get(id) || null;
  }

  async findByUserId(userId: string): Promise<Membership | null> {
    return Array.from(this.memberships.values()).find(m => m.userId === userId) || null;
  }

  async findByCommitment(commitment: string): Promise<Membership | null> {
    return Array.from(this.memberships.values()).find(m => m.commitment === commitment) || null;
  }

  async findByRole(role: Membership['role']): Promise<Membership[]> {
    return Array.from(this.memberships.values()).filter(m => m.role === role);
  }

  async findByRoleAndStatus(
    role: Membership['role'],
    status: Membership['status']
  ): Promise<Membership[]> {
    return Array.from(this.memberships.values()).filter(
      m => m.role === role && m.status === status
    );
  }

  async updateStatus(id: string, status: Membership['status']): Promise<Membership> {
    const membership = this.memberships.get(id);
    if (!membership) {
      throw new NotFoundError('Membership', id);
    }

    const updated = { ...membership, status };
    this.memberships.set(id, updated);
    return updated;
  }

  async updateRole(id: string, role: Membership['role']): Promise<Membership> {
    const membership = this.memberships.get(id);
    if (!membership) {
      throw new NotFoundError('Membership', id);
    }

    const updated = { ...membership, role };
    this.memberships.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<void> {
    if (!this.memberships.has(id)) {
      throw new NotFoundError('Membership', id);
    }
    this.memberships.delete(id);
  }

  // Helper methods para testing
  clear(): void {
    this.memberships.clear();
    this.idCounter = 1;
  }

  getAll(): Membership[] {
    return Array.from(this.memberships.values());
  }
}
