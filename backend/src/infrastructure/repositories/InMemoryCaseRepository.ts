import { ICaseRepository } from '../../interfaces/repositories/ICaseRepository';
import { Case } from '../../types/models';
import { NotFoundError } from '../../utils/errors';

/**
 * Implementación in-memory de ICaseRepository
 */
export class InMemoryCaseRepository implements ICaseRepository {
  private cases: Map<string, Case> = new Map();
  private idCounter = 1;

  async create(reportCase: Omit<Case, 'id' | 'createdAt' | 'updatedAt'>): Promise<Case> {
    const id = `case-${this.idCounter++}`;
    const now = new Date();

    const newCase: Case = {
      id,
      ...reportCase,
      createdAt: now,
      updatedAt: now
    };

    this.cases.set(id, newCase);
    return newCase;
  }

  async findById(id: string): Promise<Case | null> {
    return this.cases.get(id) || null;
  }

  async findByCid(cid: string): Promise<Case | null> {
    return Array.from(this.cases.values()).find(c => c.cid === cid) || null;
  }

  async findAll(): Promise<Case[]> {
    return Array.from(this.cases.values());
  }

  async findByState(state: Case['state']): Promise<Case[]> {
    return Array.from(this.cases.values()).filter(c => c.state === state);
  }

  async findByAssignee(reviewerId: string): Promise<Case[]> {
    return Array.from(this.cases.values()).filter(c => c.assignedTo === reviewerId);
  }

  async updateState(id: string, state: Case['state']): Promise<Case> {
    const reportCase = this.cases.get(id);
    if (!reportCase) {
      throw new NotFoundError('Case', id);
    }

    const updated = {
      ...reportCase,
      state,
      updatedAt: new Date()
    };

    this.cases.set(id, updated);
    return updated;
  }

  async assign(id: string, reviewerId: string): Promise<Case> {
    const reportCase = this.cases.get(id);
    if (!reportCase) {
      throw new NotFoundError('Case', id);
    }

    const updated = {
      ...reportCase,
      assignedTo: reviewerId,
      state: 'UNDER_REVIEW' as const,
      updatedAt: new Date()
    };

    this.cases.set(id, updated);
    return updated;
  }

  async close(id: string, resolution: 'RESOLVED' | 'REJECTED', note?: string): Promise<Case> {
    const reportCase = this.cases.get(id);
    if (!reportCase) {
      throw new NotFoundError('Case', id);
    }

    const updated = {
      ...reportCase,
      state: resolution,
      notes: note,
      updatedAt: new Date()
    };

    this.cases.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<void> {
    if (!this.cases.has(id)) {
      throw new NotFoundError('Case', id);
    }
    this.cases.delete(id);
  }

  // Helper methods para testing
  clear(): void {
    this.cases.clear();
    this.idCounter = 1;
  }

  getAll(): Case[] {
    return Array.from(this.cases.values());
  }
}
