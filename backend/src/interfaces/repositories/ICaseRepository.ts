import { Case } from '../../types/models';

/**
 * Interface para repositorio de casos/denuncias
 */
export interface ICaseRepository {
  /**
   * Crear un nuevo caso
   */
  create(reportCase: Omit<Case, 'id' | 'createdAt' | 'updatedAt'>): Promise<Case>;

  /**
   * Buscar caso por ID
   */
  findById(id: string): Promise<Case | null>;

  /**
   * Buscar caso por CID (IPFS)
   */
  findByCid(cid: string): Promise<Case | null>;

  /**
   * Listar todos los casos
   */
  findAll(): Promise<Case[]>;

  /**
   * Listar casos por estado
   */
  findByState(state: Case['state']): Promise<Case[]>;

  /**
   * Listar casos asignados a un reviewer
   */
  findByAssignee(reviewerId: string): Promise<Case[]>;

  /**
   * Actualizar estado de caso
   */
  updateState(id: string, state: Case['state']): Promise<Case>;

  /**
   * Asignar caso a reviewer
   */
  assign(id: string, reviewerId: string): Promise<Case>;

  /**
   * Cerrar caso con resolución
   */
  close(id: string, resolution: 'RESOLVED' | 'REJECTED', note?: string): Promise<Case>;

  /**
   * Eliminar caso
   */
  delete(id: string): Promise<void>;
}
