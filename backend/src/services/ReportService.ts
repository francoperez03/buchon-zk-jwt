import { ICaseRepository } from '../interfaces/repositories/ICaseRepository';
import { IStorageProvider } from '../interfaces/providers/IStorageProvider';
import { ProofService } from './ProofService';
import { Case, CaseState } from '../types/models';
import { SubmitReportDto } from '../types/dtos';
import { VerifyProofParams } from '../interfaces/providers/ISemaphoreProvider';
import { NotFoundError, ValidationError, UnauthorizedError } from '../utils/errors';

/**
 * Servicio de gestión de denuncias/reportes
 * Maneja creación, listado y gestión de casos
 */
export class ReportService {
  constructor(
    private caseRepo: ICaseRepository,
    private storageProvider: IStorageProvider,
    private proofService: ProofService
  ) {}

  /**
   * Enviar una nueva denuncia (requiere proof de Worker)
   */
  async submitReport(dto: SubmitReportDto): Promise<Case> {
    // Verificar la prueba
    const proofParams: VerifyProofParams = {
      proof: dto.proof,
      merkleTreeRoot: dto.merkleRoot,
      nullifierHash: dto.nullifierHash,
      externalNullifier: dto.externalNullifier,
      signal: dto.signal
    };
    console.log('proofParams', proofParams);
    const verification = await this.proofService.verifyProof(proofParams, 'Worker', dto.merkleTreeDepth);

    if (!verification.valid) {
      throw new UnauthorizedError(verification.error || 'Invalid proof');
    }

    // Verificar que el CID existe en storage
    const cidExists = await this.storageProvider.exists(dto.payloadCID);
    if (!cidExists) {
      throw new ValidationError('Payload CID not found in storage');
    }

    // Crear el caso
    const reportCase = await this.caseRepo.create({
      cid: dto.payloadCID,
      state: 'NEW'
    });

    // Guardar nullifier para prevenir doble-reporting
    await this.proofService.saveNullifier(dto.nullifierHash, dto.externalNullifier);

    return reportCase;
  }

  /**
   * Listar todos los casos (MVP: sin verificación)
   * TODO: En producción, implementar verificación de proof de Reviewer/Admin
   */
  async listReportsPublic(): Promise<Case[]> {
    // MVP: Listar sin verificación
    // Los casos son anónimos de todas formas, solo muestran CID y estado
    return await this.caseRepo.findAll();
  }

  /**
   * Listar todos los casos (requiere proof de Reviewer o Admin)
   * Mantener para implementación futura
   */
  async listReports(
    proof: unknown,
    merkleRoot: string,
    role: 'Reviewer' | 'Admin'
  ): Promise<Case[]> {
    // Verificar proof de Reviewer/Admin
    const tempNullifier = `list-reports:${Date.now()}`;

    const proofParams: VerifyProofParams = {
      proof,
      merkleTreeRoot: merkleRoot,
      nullifierHash: tempNullifier,
      externalNullifier: 'buchon:list-reports',
      signal: 'list'
    };

    const verification = await this.proofService.verifyProof(proofParams, role);

    if (!verification.valid) {
      throw new UnauthorizedError(verification.error || 'Invalid proof');
    }

    return await this.caseRepo.findAll();
  }

  /**
   * Obtener un caso específico por ID
   */
  async getCase(caseId: string): Promise<Case> {
    const reportCase = await this.caseRepo.findById(caseId);
    
    if (!reportCase) {
      throw new NotFoundError('Case', caseId);
    }

    return reportCase;
  }

  /**
   * Obtener el contenido cifrado de un caso
   */
  async getCaseContent(caseId: string): Promise<Buffer> {
    const reportCase = await this.getCase(caseId);
    
    return await this.storageProvider.download(reportCase.cid);
  }

  /**
   * Listar casos por estado
   */
  async listByState(state: CaseState): Promise<Case[]> {
    return await this.caseRepo.findByState(state);
  }

  /**
   * Asignar caso a un reviewer
   */
  async assignCase(caseId: string, reviewerId: string): Promise<Case> {
    const reportCase = await this.caseRepo.findById(caseId);
    
    if (!reportCase) {
      throw new NotFoundError('Case', caseId);
    }

    if (reportCase.state !== 'NEW') {
      throw new ValidationError('Can only assign cases in NEW state');
    }

    return await this.caseRepo.assign(caseId, reviewerId);
  }

  /**
   * Cerrar caso con resolución
   */
  async closeCase(
    caseId: string,
    resolution: 'RESOLVED' | 'REJECTED',
    note?: string
  ): Promise<Case> {
    const reportCase = await this.caseRepo.findById(caseId);
    
    if (!reportCase) {
      throw new NotFoundError('Case', caseId);
    }

    if (reportCase.state === 'RESOLVED' || reportCase.state === 'REJECTED') {
      throw new ValidationError('Case is already closed');
    }

    return await this.caseRepo.close(caseId, resolution, note);
  }

  /**
   * Actualizar estado de caso
   */
  async updateState(caseId: string, newState: CaseState): Promise<Case> {
    const reportCase = await this.caseRepo.findById(caseId);
    
    if (!reportCase) {
      throw new NotFoundError('Case', caseId);
    }

    return await this.caseRepo.updateState(caseId, newState);
  }
}
