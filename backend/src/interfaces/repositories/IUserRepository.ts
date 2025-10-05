import { UserShell } from '../../types/models';

/**
 * Interface para repositorio de usuarios
 * Define operaciones CRUD para UserShell
 */
export interface IUserRepository {
  /**
   * Crear un nuevo usuario
   */
  create(user: Omit<UserShell, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserShell>;

  /**
   * Buscar usuario por ID
   */
  findById(id: string): Promise<UserShell | null>;

  /**
   * Listar todos los usuarios con status específico
   */
  findByStatus(status: UserShell['status']): Promise<UserShell[]>;

  /**
   * Actualizar status de usuario
   */
  updateStatus(id: string, status: UserShell['status']): Promise<UserShell>;

  /**
   * Eliminar usuario
   */
  delete(id: string): Promise<void>;
}
