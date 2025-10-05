import { Membership } from '../../types/models';

/**
 * Interface para repositorio de memberships
 * Gestiona la relación entre usuarios y grupos Semaphore
 */
export interface IMembershipRepository {
  /**
   * Crear una nueva membership
   */
  create(membership: Omit<Membership, 'id' | 'addedAt'>): Promise<Membership>;

  /**
   * Buscar membership por ID
   */
  findById(id: string): Promise<Membership | null>;

  /**
   * Buscar membership por userId
   */
  findByUserId(userId: string): Promise<Membership | null>;

  /**
   * Buscar membership por commitment
   */
  findByCommitment(commitment: string): Promise<Membership | null>;

  /**
   * Listar memberships por rol
   */
  findByRole(role: Membership['role']): Promise<Membership[]>;

  /**
   * Listar memberships por rol y status
   */
  findByRoleAndStatus(
    role: Membership['role'],
    status: Membership['status']
  ): Promise<Membership[]>;

  /**
   * Actualizar status de membership
   */
  updateStatus(id: string, status: Membership['status']): Promise<Membership>;

  /**
   * Actualizar rol de membership
   */
  updateRole(id: string, role: Membership['role']): Promise<Membership>;

  /**
   * Eliminar membership
   */
  delete(id: string): Promise<void>;
}
