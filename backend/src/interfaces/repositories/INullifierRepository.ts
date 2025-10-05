import { Nullifier } from '../../types/models';

/**
 * Interface para repositorio de nullifiers
 * Previene doble-signaling guardando nullifier hashes usados
 */
export interface INullifierRepository {
  /**
   * Crear/guardar un nullifier
   */
  create(nullifier: Omit<Nullifier, 'id' | 'usedAt'>): Promise<Nullifier>;

  /**
   * Verificar si un nullifier ya fue usado en un scope
   */
  exists(hash: string, scope: string): Promise<boolean>;

  /**
   * Buscar nullifier por hash y scope
   */
  findByHashAndScope(hash: string, scope: string): Promise<Nullifier | null>;

  /**
   * Listar nullifiers por scope
   */
  findByScope(scope: string): Promise<Nullifier[]>;

  /**
   * Eliminar nullifiers antiguos (limpieza)
   */
  deleteOlderThan(date: Date): Promise<number>;
}
