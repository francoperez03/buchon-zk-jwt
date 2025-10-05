import { describe, it, expect, beforeEach } from 'vitest';
import { InMemoryNullifierRepository } from '../../../src/infrastructure/repositories/InMemoryNullifierRepository';

describe('InMemoryNullifierRepository', () => {
  let repo: InMemoryNullifierRepository;

  beforeEach(() => {
    repo = new InMemoryNullifierRepository();
  });

  describe('create', () => {
    it('should create a nullifier', async () => {
      const nullifier = await repo.create({
        hash: 'hash123',
        scope: 'voting-round-1'
      });

      expect(nullifier).toHaveProperty('id');
      expect(nullifier).toHaveProperty('usedAt');
      expect(nullifier.hash).toBe('hash123');
      expect(nullifier.scope).toBe('voting-round-1');
    });
  });

  describe('exists', () => {
    it('should return true if nullifier exists', async () => {
      await repo.create({
        hash: 'hash123',
        scope: 'voting-round-1'
      });

      const exists = await repo.exists('hash123', 'voting-round-1');
      expect(exists).toBe(true);
    });

    it('should return false if nullifier does not exist', async () => {
      const exists = await repo.exists('hash123', 'voting-round-1');
      expect(exists).toBe(false);
    });

    it('should be scoped by hash AND scope', async () => {
      await repo.create({
        hash: 'hash123',
        scope: 'voting-round-1'
      });

      // Same hash, different scope
      const exists1 = await repo.exists('hash123', 'voting-round-2');
      expect(exists1).toBe(false);

      // Different hash, same scope
      const exists2 = await repo.exists('hash456', 'voting-round-1');
      expect(exists2).toBe(false);
    });
  });

  describe('findByHashAndScope', () => {
    it('should find nullifier by hash and scope', async () => {
      const created = await repo.create({
        hash: 'hash123',
        scope: 'voting-round-1'
      });

      const found = await repo.findByHashAndScope('hash123', 'voting-round-1');
      expect(found).toEqual(created);
    });

    it('should return null if not found', async () => {
      const found = await repo.findByHashAndScope('hash123', 'voting-round-1');
      expect(found).toBeNull();
    });
  });

  describe('findByScope', () => {
    it('should find all nullifiers in scope', async () => {
      await repo.create({ hash: 'hash1', scope: 'voting-round-1' });
      await repo.create({ hash: 'hash2', scope: 'voting-round-1' });
      await repo.create({ hash: 'hash3', scope: 'voting-round-2' });

      const nullifiers = await repo.findByScope('voting-round-1');
      expect(nullifiers).toHaveLength(2);
    });

    it('should return empty array if no nullifiers in scope', async () => {
      const nullifiers = await repo.findByScope('voting-round-1');
      expect(nullifiers).toEqual([]);
    });
  });

  describe('deleteOlderThan', () => {
    it('should delete nullifiers older than date', async () => {
      // Crear nullifiers con fechas diferentes
      const old1 = await repo.create({ hash: 'hash1', scope: 'scope1' });
      
      // Esperar un poco
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const cutoffDate = new Date();
      
      // Esperar un poco más
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const new1 = await repo.create({ hash: 'hash2', scope: 'scope1' });

      const deleted = await repo.deleteOlderThan(cutoffDate);
      
      expect(deleted).toBe(1);
      expect(await repo.findByHashAndScope('hash1', 'scope1')).toBeNull();
      expect(await repo.findByHashAndScope('hash2', 'scope1')).not.toBeNull();
    });
  });
});
