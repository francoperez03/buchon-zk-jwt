import { describe, it, expect, beforeEach } from 'vitest';
import { InMemoryUserRepository } from '../../../src/infrastructure/repositories/InMemoryUserRepository';

describe('InMemoryUserRepository', () => {
  let repo: InMemoryUserRepository;

  beforeEach(() => {
    repo = new InMemoryUserRepository();
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const user = await repo.create({ status: 'PENDING' });

      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('createdAt');
      expect(user).toHaveProperty('updatedAt');
      expect(user.status).toBe('PENDING');
    });

    it('should generate unique IDs', async () => {
      const user1 = await repo.create({ status: 'PENDING' });
      const user2 = await repo.create({ status: 'PENDING' });

      expect(user1.id).not.toBe(user2.id);
    });
  });

  describe('findById', () => {
    it('should find user by id', async () => {
      const created = await repo.create({ status: 'PENDING' });
      const found = await repo.findById(created.id);

      expect(found).toEqual(created);
    });

    it('should return null if user not found', async () => {
      const found = await repo.findById('non-existent');

      expect(found).toBeNull();
    });
  });

  describe('findByStatus', () => {
    it('should find users by status', async () => {
      await repo.create({ status: 'PENDING' });
      await repo.create({ status: 'APPROVED' });
      await repo.create({ status: 'PENDING' });

      const pending = await repo.findByStatus('PENDING');
      const approved = await repo.findByStatus('APPROVED');

      expect(pending).toHaveLength(2);
      expect(approved).toHaveLength(1);
    });

    it('should return empty array if no users with status', async () => {
      const users = await repo.findByStatus('APPROVED');

      expect(users).toEqual([]);
    });
  });

  describe('updateStatus', () => {
    it('should update user status', async () => {
      const user = await repo.create({ status: 'PENDING' });
      
      // Esperar un poco para asegurar timestamps diferentes
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const updated = await repo.updateStatus(user.id, 'APPROVED');

      expect(updated.status).toBe('APPROVED');
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(user.updatedAt.getTime());
    });

    it('should throw error if user not found', async () => {
      await expect(
        repo.updateStatus('non-existent', 'APPROVED')
      ).rejects.toThrow('not found');
    });
  });

  describe('delete', () => {
    it('should delete user', async () => {
      const user = await repo.create({ status: 'PENDING' });
      await repo.delete(user.id);

      const found = await repo.findById(user.id);
      expect(found).toBeNull();
    });

    it('should throw error if user not found', async () => {
      await expect(
        repo.delete('non-existent')
      ).rejects.toThrow('not found');
    });
  });
});
