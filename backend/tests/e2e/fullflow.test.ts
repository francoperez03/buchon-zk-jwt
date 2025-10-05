import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { 
  app, 
  userRepo, 
  membershipRepo, 
  groupRepo, 
  caseRepo, 
  nullifierRepo,
  storageProvider,
  groupService
} from '../../src/app';

describe('Buchon API Full Flow E2E', () => {
  // Limpiar estado antes de cada test
  beforeEach(async () => {
    userRepo.clear();
    membershipRepo.clear();
    groupRepo.clear();
    caseRepo.clear();
    nullifierRepo.clear();
    storageProvider.clear();
    
    // Reinicializar grupos vacíos
    await groupService.initializeGroups();
  });

  describe('Complete Enrollment → Report → Review Flow', () => {
    it('should complete full workflow from enrollment to report submission', async () => {
      // ==========================================
      // STEP 1: Worker solicita enrollment
      // ==========================================
      const workerCommitment = '12345678901234567890';
      
      const enrollResponse = await request(app)
        .post('/api/enroll/request')
        .send({ identityCommitment: workerCommitment })
        .expect(201);

      expect(enrollResponse.body.success).toBe(true);
      expect(enrollResponse.body.data.user.status).toBe('PENDING');
      expect(enrollResponse.body.data.membership.commitment).toBe(workerCommitment);
      
      const userId = enrollResponse.body.data.user.id;
      const membershipId = enrollResponse.body.data.membership.id;

      // ==========================================
      // STEP 2: Admin lista usuarios pending
      // ==========================================
      const pendingResponse = await request(app)
        .get('/api/admin/users/pending')
        .expect(200);

      expect(pendingResponse.body.success).toBe(true);
      expect(pendingResponse.body.data).toHaveLength(1);
      expect(pendingResponse.body.data[0].user.id).toBe(userId);

      // ==========================================
      // STEP 3: Admin aprueba usuario como Worker
      // ==========================================
      const approveResponse = await request(app)
        .post('/api/admin/users/approve')
        .send({ 
          userId, 
          role: 'Worker' 
        })
        .expect(200);

      expect(approveResponse.body.success).toBe(true);
      expect(approveResponse.body.data.user.status).toBe('APPROVED');
      expect(approveResponse.body.data.membership.role).toBe('Worker');

      // ==========================================
      // STEP 4: Verificar que el grupo Worker tiene el nuevo miembro
      // ==========================================
      const groupRootResponse = await request(app)
        .get('/api/group/root/Worker')
        .expect(200);

      expect(groupRootResponse.body.success).toBe(true);
      expect(groupRootResponse.body.data.merkleRoot).toBeDefined();
      expect(groupRootResponse.body.data.merkleRoot).not.toBe('0'); // No es root vacío

      const merkleRoot = groupRootResponse.body.data.merkleRoot;

      // ==========================================
      // STEP 5: Obtener miembros del grupo Worker
      // ==========================================
      const membersResponse = await request(app)
        .get('/api/group/members/Worker')
        .expect(200);

      expect(membersResponse.body.success).toBe(true);
      expect(membersResponse.body.data.members).toContain(workerCommitment);

      // ==========================================
      // STEP 6: Subir payload cifrado (simular reporte)
      // ==========================================
      const reportContent = JSON.stringify({
        encrypted: true,
        data: 'Denuncia de corrupción en el departamento X'
      });

      const uploadResponse = await request(app)
        .post('/api/report/upload')
        .send({ content: reportContent })
        .expect(200);

      expect(uploadResponse.body.success).toBe(true);
      expect(uploadResponse.body.data.cid).toBeDefined();
      
      const payloadCID = uploadResponse.body.data.cid;

      // ==========================================
      // STEP 7: Intentar enviar reporte con proof ZK inválido (simulado)
      // ==========================================
      // NOTA: En un entorno real, aquí se generaría una prueba ZK real
      // Para este MVP, usamos datos de prueba que serán rechazados
      const submitResponse = await request(app)
        .post('/api/report')
        .send({
          proof: ['0x123', '0x456'], // Proof simulado - será rechazado
          merkleRoot: merkleRoot,
          nullifierHash: 'nullifier_' + Date.now(),
          externalNullifier: 'buchon:report:2025',
          signal: 'report',
          payloadCID: payloadCID
        })
        .expect(401); // Proof inválido, se rechaza correctamente

      // Verificar que el error es por proof inválido
      expect(submitResponse.body.success).toBe(false);
      expect(submitResponse.body.error.message).toContain('proof');

      // ==========================================
      // STEP 8: Listar grupos (debería mostrar Worker con miembros)
      // ==========================================
      const groupsResponse = await request(app)
        .get('/api/group/all')
        .expect(200);

      expect(groupsResponse.body.success).toBe(true);
      expect(groupsResponse.body.data.length).toBeGreaterThanOrEqual(1); // Al menos Worker
      
      const workerGroup = groupsResponse.body.data.find((g: any) => g.role === 'Worker');
      expect(workerGroup).toBeDefined();
      expect(workerGroup.merkleRoot).not.toBe('0'); // Worker tiene miembros
    });

    it('should reject enrollment request with invalid commitment', async () => {
      const response = await request(app)
        .post('/api/enroll/request')
        .send({ identityCommitment: 123 }) // Número en lugar de string
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should prevent duplicate enrollment', async () => {
      const commitment = '11111111111111111111';

      // Primer enrollment
      await request(app)
        .post('/api/enroll/request')
        .send({ identityCommitment: commitment })
        .expect(201);

      // Segundo enrollment con mismo commitment
      const response = await request(app)
        .post('/api/enroll/request')
        .send({ identityCommitment: commitment })
        .expect(409); // Conflict

      expect(response.body.success).toBe(false);
    });

    it('should handle role changes correctly', async () => {
      // Crear y aprobar usuario
      const commitment = '99999999999999999999';
      
      const enrollResp = await request(app)
        .post('/api/enroll/request')
        .send({ identityCommitment: commitment })
        .expect(201);

      const userId = enrollResp.body.data.user.id;

      await request(app)
        .post('/api/admin/users/approve')
        .send({ userId, role: 'Worker' })
        .expect(200);

      // Cambiar rol a Reviewer
      const changeRoleResp = await request(app)
        .post(`/api/admin/users/${userId}/role`)
        .send({ role: 'Reviewer' })
        .expect(200);

      expect(changeRoleResp.body.success).toBe(true);
      expect(changeRoleResp.body.data.role).toBe('Reviewer');

      // Verificar que el grupo Reviewer ahora tiene el miembro
      const reviewerMembersResp = await request(app)
        .get('/api/group/members/Reviewer')
        .expect(200);

      expect(reviewerMembersResp.body.data.members).toContain(commitment);

      // Verificar que el grupo Worker ya no lo tiene
      const workerMembersResp = await request(app)
        .get('/api/group/members/Worker')
        .expect(200);

      expect(workerMembersResp.body.data.members).not.toContain(commitment);
    });

    it('should reject user correctly', async () => {
      const commitment = '88888888888888888888';
      
      const enrollResp = await request(app)
        .post('/api/enroll/request')
        .send({ identityCommitment: commitment })
        .expect(201);

      const userId = enrollResp.body.data.user.id;

      // Rechazar usuario
      const rejectResp = await request(app)
        .post(`/api/admin/users/${userId}/reject`)
        .expect(200);

      expect(rejectResp.body.success).toBe(true);
      expect(rejectResp.body.data.status).toBe('REJECTED');

      // Verificar que no aparece en pending
      const pendingResp = await request(app)
        .get('/api/admin/users/pending')
        .expect(200);

      expect(pendingResp.body.data).toHaveLength(0);
    });

    it('should handle storage operations correctly', async () => {
      const content = 'Test encrypted payload';

      // Upload
      const uploadResp = await request(app)
        .post('/api/report/upload')
        .send({ content })
        .expect(200);

      const cid = uploadResp.body.data.cid;
      expect(cid).toMatch(/^Qm/); // IPFS-like CID

      // Verificar que existe en storage
      const exists = await storageProvider.exists(cid);
      expect(exists).toBe(true);

      // Download
      const downloaded = await storageProvider.download(cid);
      expect(downloaded.toString('utf-8')).toBe(content);
    });

    it('should validate group role parameters', async () => {
      // Invalid role
      const response = await request(app)
        .get('/api/group/root/InvalidRole')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });
});
