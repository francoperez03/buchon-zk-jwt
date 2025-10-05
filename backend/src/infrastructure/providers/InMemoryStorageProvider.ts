import { IStorageProvider } from '../../interfaces/providers/IStorageProvider';
import { NotFoundError } from '../../utils/errors';

/**
 * Implementación in-memory de IStorageProvider
 * Simula IPFS pero guarda todo en memoria
 */
export class InMemoryStorageProvider implements IStorageProvider {
  private storage: Map<string, Buffer> = new Map();
  private pinnedCids: Set<string> = new Set();
  private cidCounter = 1;

  async upload(content: string | Buffer): Promise<string> {
    // Generar CID fake (en IPFS real sería el hash del contenido)
    const cid = `Qm${this.generateRandomHash()}`;
    
    // Convertir a Buffer si es string
    const buffer = typeof content === 'string' 
      ? Buffer.from(content, 'utf-8') 
      : content;

    this.storage.set(cid, buffer);
    
    // Auto-pin por defecto
    this.pinnedCids.add(cid);
    
    this.cidCounter++;
    return cid;
  }

  async download(cid: string): Promise<Buffer> {
    const content = this.storage.get(cid);
    
    if (!content) {
      throw new NotFoundError('Content', cid);
    }

    return content;
  }

  async exists(cid: string): Promise<boolean> {
    return this.storage.has(cid);
  }

  async pin(cid: string): Promise<void> {
    if (!this.storage.has(cid)) {
      throw new NotFoundError('Content', cid);
    }
    this.pinnedCids.add(cid);
  }

  async unpin(cid: string): Promise<void> {
    this.pinnedCids.delete(cid);
  }

  // Helper methods para testing
  clear(): void {
    this.storage.clear();
    this.pinnedCids.clear();
    this.cidCounter = 1;
  }

  getAllCids(): string[] {
    return Array.from(this.storage.keys());
  }

  isPinned(cid: string): boolean {
    return this.pinnedCids.has(cid);
  }

  private generateRandomHash(): string {
    // Generar hash fake que parezca IPFS CID
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let hash = '';
    for (let i = 0; i < 44; i++) {
      hash += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return hash;
  }
}
