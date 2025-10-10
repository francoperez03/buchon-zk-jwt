/**
 * Data Transfer Objects (DTOs)
 */

export interface EnrollRequestDto {
  identityCommitment: string;
}

export interface ApproveUserDto {
  userId: string;
  role: 'Worker' | 'Reviewer' | 'Admin';
}

export interface SubmitReportDto {
  proof: unknown;
  merkleTreeDepth: number;
  merkleRoot: string;
  nullifierHash: string;
  externalNullifier: string;
  signal: string;
  payloadCID: string;
}

export interface ListReportsDto {
  proof: unknown;
  merkleRoot: string;
  role: 'Reviewer' | 'Admin';
}

export interface AssignCaseDto {
  caseId: string;
  reviewerId: string;
}

export interface CloseCaseDto {
  caseId: string;
  resolution: 'RESOLVED' | 'REJECTED';
  note?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}
