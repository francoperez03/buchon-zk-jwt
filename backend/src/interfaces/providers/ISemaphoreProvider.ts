/**
 * Interface para provider de Semaphore
 * Abstrae operaciones con pruebas ZK y grupos
 */

export interface SemaphoreProof {
  proof: unknown;
  merkleTreeRoot: string;
  nullifierHash: string;
  signal: string;
}

export interface VerifyProofParams {
  proof: unknown;
  merkleTreeRoot: string;
  nullifierHash: string;
  externalNullifier: string;
  signal: string;
}

export interface ISemaphoreProvider {
  /**
   * Verificar una prueba Semaphore
   */
  verifyProof(params: VerifyProofParams, depth: number): Promise<boolean>;

  /**
   * Crear un nuevo grupo con miembros
   */
  createGroup(members: string[]): Promise<string>;

  /**
   * Agregar miembro a grupo existente
   */
  addMember(existingMembers: string[], newMember: string): Promise<string>;

  /**
   * Obtener root de grupo
   */
  getGroupRoot(members: string[]): Promise<string>;

  /**
   * Obtener profundidad del árbol
   */
  getDepth(): number;
}
