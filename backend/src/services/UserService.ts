import { IUserRepository } from '../interfaces/repositories/IUserRepository';
import { IMembershipRepository } from '../interfaces/repositories/IMembershipRepository';
import { IGroupRepository } from '../interfaces/repositories/IGroupRepository';
import { ISemaphoreProvider } from '../interfaces/providers/ISemaphoreProvider';
import { UserShell, Membership, UserRole } from '../types/models';
import { NotFoundError, ConflictError } from '../utils/errors';

/**
 * Servicio de gestión de usuarios
 * Maneja enrollment, aprobación y gestión de roles
 */
export class UserService {
  constructor(
    private userRepo: IUserRepository,
    private membershipRepo: IMembershipRepository,
    private groupRepo: IGroupRepository,
    private semaphoreProvider: ISemaphoreProvider
  ) {}

  /**
   * Solicitar enrollment (crear usuario pending)
   */
  async enrollRequest(identityCommitment: string): Promise<{ user: UserShell; membership: Membership }> {
    // Verificar que el commitment no esté ya registrado
    const existing = await this.membershipRepo.findByCommitment(identityCommitment);
    if (existing) {
      throw new ConflictError('Identity commitment already registered');
    }

    // Crear user shell
    const user = await this.userRepo.create({ status: 'PENDING' });

    // Crear membership pending
    const membership = await this.membershipRepo.create({
      userId: user.id,
      commitment: identityCommitment,
      role: 'Worker',  // Por defecto Worker
      status: 'PENDING'
    });

    return { user, membership };
  }

  /**
   * Aprobar usuario y agregarlo al grupo Semaphore
   */
  async approveUser(userId: string, role: UserRole): Promise<{ user: UserShell; membership: Membership }> {
    // Verificar que el usuario existe
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new NotFoundError('User', userId);
    }

    // Verificar que no esté ya aprobado
    if (user.status === 'APPROVED') {
      throw new ConflictError('User already approved');
    }

    // Obtener membership
    const membership = await this.membershipRepo.findByUserId(userId);
    if (!membership) {
      throw new NotFoundError('Membership', userId);
    }

    // Actualizar user status
    const updatedUser = await this.userRepo.updateStatus(userId, 'APPROVED');

    // Actualizar membership
    await this.membershipRepo.updateStatus(membership.id, 'APPROVED');
    const finalMembership = await this.membershipRepo.updateRole(membership.id, role);

    // Actualizar grupo Semaphore
    await this.updateGroupRoot(role, finalMembership.commitment);

    return { user: updatedUser, membership: finalMembership };
  }

  /**
   * Listar usuarios pending
   */
  async getPendingUsers(): Promise<Array<{ user: UserShell; membership: Membership }>> {
    const pendingUsers = await this.userRepo.findByStatus('PENDING');
    
    const results = await Promise.all(
      pendingUsers.map(async (user) => {
        const membership = await this.membershipRepo.findByUserId(user.id);
        return { user, membership: membership! };
      })
    );

    return results;
  }

  /**
   * Rechazar usuario
   */
  async rejectUser(userId: string): Promise<UserShell> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new NotFoundError('User', userId);
    }

    return await this.userRepo.updateStatus(userId, 'REJECTED');
  }

  /**
   * Cambiar rol de usuario
   */
  async changeUserRole(userId: string, newRole: UserRole): Promise<Membership> {
    const membership = await this.membershipRepo.findByUserId(userId);
    if (!membership) {
      throw new NotFoundError('Membership for user', userId);
    }

    if (membership.status !== 'APPROVED') {
      throw new ConflictError('Cannot change role of non-approved user');
    }

    const oldRole = membership.role;

    // Actualizar role
    const updated = await this.membershipRepo.updateRole(membership.id, newRole);

    // Actualizar grupos Semaphore (remover del viejo, agregar al nuevo)
    await this.updateGroupRoot(oldRole, membership.commitment, true); // remove
    await this.updateGroupRoot(newRole, membership.commitment, false); // add

    return updated;
  }

  /**
   * Helper: Actualizar root del grupo Semaphore
   */
  private async updateGroupRoot(role: UserRole, commitment: string, remove: boolean = false): Promise<void> {
    // Obtener todos los miembros aprobados del rol
    const members = await this.membershipRepo.findByRoleAndStatus(role, 'APPROVED');
    
    let commitments = members.map(m => m.commitment);

    if (remove) {
      // Remover commitment
      commitments = commitments.filter(c => c !== commitment);
    } else {
      // Agregar commitment si no existe
      if (!commitments.includes(commitment)) {
        commitments.push(commitment);
      }
    }

    // Calcular nuevo root
    const newRoot = commitments.length > 0
      ? await this.semaphoreProvider.getGroupRoot(commitments)
      : '0'; // Root vacío

    // Guardar estado del grupo
    await this.groupRepo.upsert({
      role,
      merkleRoot: newRoot,
      depth: this.semaphoreProvider.getDepth(),
      updatedAt: new Date()
    });
  }
}
