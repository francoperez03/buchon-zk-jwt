/**
 * Modelos de dominio de Buchon
 */

export interface UserShell {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
}

export interface Membership {
  id: string;
  userId: string;
  commitment: string;  // Identity commitment de Semaphore
  role: 'Worker' | 'Reviewer' | 'Admin';
  status: 'PENDING' | 'APPROVED';
  addedAt: Date;
}

export interface GroupState {
  id: string;
  role: string;  // 'Workers', 'Reviewers', 'Admins'
  merkleRoot: string;
  depth: number;
  updatedAt: Date;
}

export interface Case {
  id: string;
  cid: string;  // IPFS CID del payload cifrado
  state: 'NEW' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
  assignedTo?: string;  // Reviewer ID (opcional)
  notes?: string;
}

export interface Nullifier {
  id: string;
  hash: string;  // nullifierHash
  scope: string;  // externalNullifier
  usedAt: Date;
}

export type UserRole = 'Worker' | 'Reviewer' | 'Admin';
export type UserStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type CaseState = 'NEW' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED';
