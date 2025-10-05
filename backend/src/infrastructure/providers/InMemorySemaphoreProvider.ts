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

  async verifyProof(params: VerifyProofParams, _depth: number): Promise<boolean> {
    try {
      // La API de Semaphore espera estos nombres específicos
      const isValid = await verifyProof({
        merkleTreeRoot: params.merkleTreeRoot,
        nullifier: params.nullifierHash,  // API usa "nullifier", no "nullifierHash"
        externalNullifier: params.externalNullifier,
        signal: params.signal,
        proof: params.proof
      } as any); // Cast temporal hasta que tengamos los tipos correctos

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
