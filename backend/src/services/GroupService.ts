import { IGroupRepository } from '../interfaces/repositories/IGroupRepository';
import { IMembershipRepository } from '../interfaces/repositories/IMembershipRepository';
import { GroupState, UserRole } from '../types/models';
import { NotFoundError } from '../utils/errors';

/**
 * Servicio de gestión de grupos Semaphore
 * Proporciona información sobre los grupos y sus miembros
 */
export class GroupService {
  constructor(
    private groupRepo: IGroupRepository,
    private membershipRepo: IMembershipRepository
  ) {}

  /**
   * Obtener root actual de un grupo
   */
  async getGroupRoot(role: UserRole): Promise<string> {
    const group = await this.groupRepo.findByRole(role);
    
    if (!group) {
      throw new NotFoundError('Group', role);
    }

    return group.merkleRoot;
  }

  /**
   * Obtener estado completo de un grupo
   */
  async getGroupState(role: UserRole): Promise<GroupState> {
    const group = await this.groupRepo.findByRole(role);
    
    if (!group) {
      throw new NotFoundError('Group', role);
    }

    return group;
  }

  /**
   * Obtener todos los commitments de miembros de un grupo
   */
  async getGroupMembers(role: UserRole): Promise<string[]> {
    const members = await this.membershipRepo.findByRoleAndStatus(role, 'APPROVED');
    return members.map(m => m.commitment);
  }

  /**
   * Listar todos los grupos
   */
  async listGroups(): Promise<GroupState[]> {
    return await this.groupRepo.findAll();
  }

  /**
   * Inicializar grupos vacíos (para setup inicial)
   */
  async initializeGroups(): Promise<void> {
    const roles: UserRole[] = ['Worker', 'Reviewer', 'Admin'];
    
    for (const role of roles) {
      const existing = await this.groupRepo.findByRole(role);
      
      if (!existing) {
        await this.groupRepo.upsert({
          role,
          merkleRoot: '0', // Root vacío
          depth: 20,
          updatedAt: new Date()
        });
      }
    }
  }
}
