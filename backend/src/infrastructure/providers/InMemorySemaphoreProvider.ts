import { Group } from '@semaphore-protocol/group';
import { verifyProof } from '@semaphore-protocol/proof';
import { ISemaphoreProvider, VerifyProofParams } from '../../interfaces/providers/ISemaphoreProvider';
import { env } from '../../config';

/**
 * Implementación in-memory de ISemaphoreProvider
 * Usa las librerías de Semaphore directamente
 */
export class InMemorySemaphoreProvider implements ISemaphoreProvider {
  private depth: number;

  constructor(depth: number = env.merkleTreeDepth) {
    this.depth = depth;
  }

  async verifyProof(params: VerifyProofParams, depth: number): Promise<boolean> {
    try {
      // Semaphore v4 espera un objeto SemaphoreProof completo
      const semaphoreProof = {
        merkleTreeDepth: depth,
        merkleTreeRoot: params.merkleTreeRoot,
        message: params.signal,
        nullifier: params.nullifierHash,
        scope: params.externalNullifier,
        points: params.proof as any  // Cast necesario: proof viene como unknown del DTO
      };

      console.log('Verifying proof with:', JSON.stringify(semaphoreProof, null, 2));

      const isValid = await verifyProof(semaphoreProof);

      console.log('Proof verification result:', isValid);
      return isValid;
    } catch (error) {
      console.error('Error verifying proof:', error);
      return false;
    }
  }

  async createGroup(members: string[]): Promise<string> {
    const group = new Group();
    
    // Agregar todos los miembros
    for (const member of members) {
      group.addMember(BigInt(member));
    }

    return group.root.toString();
  }

  async addMember(existingMembers: string[], newMember: string): Promise<string> {
    const group = new Group();
    
    // Recrear grupo con miembros existentes
    for (const member of existingMembers) {
      group.addMember(BigInt(member));
    }
    
    // Agregar nuevo miembro
    group.addMember(BigInt(newMember));

    return group.root.toString();
  }

  async getGroupRoot(members: string[]): Promise<string> {
    const group = new Group();
    
    for (const member of members) {
      group.addMember(BigInt(member));
    }

    return group.root.toString();
  }

  getDepth(): number {
    return this.depth;
  }
}
