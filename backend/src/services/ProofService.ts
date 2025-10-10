import { ISemaphoreProvider, VerifyProofParams } from '../interfaces/providers/ISemaphoreProvider';
import { INullifierRepository } from '../interfaces/repositories/INullifierRepository';
import { IGroupRepository } from '../interfaces/repositories/IGroupRepository';
import { UserRole } from '../types/models';
import { ValidationError } from '../utils/errors';

/**
 * Servicio de verificación de pruebas ZK
 * Verifica pruebas Semaphore y gestiona nullifiers
 */
export class ProofService {
  constructor(
    private semaphoreProvider: ISemaphoreProvider,
    private nullifierRepo: INullifierRepository,
    private groupRepo: IGroupRepository
  ) {}

  /**
   * Verificar una prueba Semaphore completa
   * Incluye verificación criptográfica y anti-replay
   */
  async verifyProof(
    proof: VerifyProofParams,
    expectedRole: UserRole,
    proofDepth?: number
  ): Promise<{ valid: boolean; error?: string }> {
    // 1. Verificar que el merkle root es el actual del grupo
    const groupState = await this.groupRepo.findByRole(expectedRole);

    if (!groupState) {
      return { valid: false, error: `Group ${expectedRole} not found` };
    }

    if (proof.merkleTreeRoot !== groupState.merkleRoot) {
      return {
        valid: false,
        error: 'Invalid merkle root. Group membership may have changed. Please refresh and try again.'
      };
    }

    // 2. Verificar que el nullifier no ha sido usado
    const nullifierExists = await this.nullifierRepo.exists(
      proof.nullifierHash,
      proof.externalNullifier
    );

    if (nullifierExists) {
      return {
        valid: false,
        error: 'This action has already been performed (nullifier already used)'
      };
    }

    // 3. Verificar la prueba criptográfica
    // Usar el depth del proof si se proporciona, sino usar el del grupo
    const depth = proofDepth !== undefined ? proofDepth : groupState.depth;
    const isValid = await this.semaphoreProvider.verifyProof(proof, depth);

    if (!isValid) {
      return { valid: false, error: 'Invalid cryptographic proof' };
    }

    return { valid: true };
  }

  /**
   * Guardar nullifier después de verificación exitosa
   */
  async saveNullifier(hash: string, scope: string): Promise<void> {
    // Verificar que no exista (double-check)
    const exists = await this.nullifierRepo.exists(hash, scope);
    if (exists) {
      throw new ValidationError('Nullifier already exists');
    }

    await this.nullifierRepo.create({ hash, scope });
  }

  /**
   * Verificar si un nullifier ya fue usado
   */
  async checkNullifier(hash: string, scope: string): Promise<boolean> {
    return await this.nullifierRepo.exists(hash, scope);
  }

  /**
   * Limpiar nullifiers antiguos (para mantenimiento)
   */
  async cleanupOldNullifiers(olderThanDays: number = 90): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);
    
    return await this.nullifierRepo.deleteOlderThan(cutoffDate);
  }
}
