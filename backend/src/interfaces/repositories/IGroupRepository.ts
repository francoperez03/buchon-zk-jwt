import { GroupState } from '../../types/models';

/**
 * Interface para repositorio de estados de grupos Semaphore
 * Almacena el merkle root actual de cada grupo
 */
export interface IGroupRepository {
  /**
   * Crear o actualizar el estado de un grupo
   */
  upsert(groupState: Omit<GroupState, 'id'>): Promise<GroupState>;

  /**
   * Buscar estado de grupo por rol
   */
  findByRole(role: string): Promise<GroupState | null>;

  /**
   * Listar todos los grupos
   */
  findAll(): Promise<GroupState[]>;

  /**
   * Eliminar grupo
   */
  delete(role: string): Promise<void>;
}
