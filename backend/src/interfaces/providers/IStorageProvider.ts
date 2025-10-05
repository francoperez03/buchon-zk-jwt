/**
 * Interface para provider de almacenamiento (IPFS)
 * Abstrae el almacenamiento de payloads cifrados
 */
export interface IStorageProvider {
  /**
   * Subir contenido y obtener CID
   */
  upload(content: string | Buffer): Promise<string>;

  /**
   * Descargar contenido por CID
   */
  download(cid: string): Promise<Buffer>;

  /**
   * Verificar si un CID existe
   */
  exists(cid: string): Promise<boolean>;

  /**
   * Pin un CID para evitar garbage collection
   */
  pin(cid: string): Promise<void>;

  /**
   * Unpin un CID
   */
  unpin(cid: string): Promise<void>;
}
