/**
 * Tipos compartidos del frontend
 */

// DTOs del backend
export interface EnrollRequestDto {
  identityCommitment: string
}

export interface ApproveUserDto {
  userId: string
  role: 'Worker' | 'Reviewer' | 'Admin'
}

export interface SubmitReportDto {
  proof: unknown
  merkleTreeDepth: number
  merkleRoot: string
  nullifierHash: string
  externalNullifier: string
  signal: string
  payloadCID: string
}

// Modelos del backend
export interface UserShell {
  id: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  createdAt: string
  updatedAt: string
}

export interface Membership {
  id: string
  userId: string
  commitment: string
  role: 'Worker' | 'Reviewer' | 'Admin'
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  createdAt: string
  updatedAt: string
}

export interface Case {
  id: string
  cid: string
  state: 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED'
  reviewerId?: string
  resolution?: 'RESOLVED' | 'REJECTED'
  note?: string
  createdAt: string
  updatedAt: string
}

export interface GroupState {
  role: 'Worker' | 'Reviewer' | 'Admin'
  merkleRoot: string
  depth: number
  updatedAt: string
}

// Respuestas de API
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: unknown
  }
}

// UI State
export type ViewType = 'home' | 'identity' | 'enroll' | 'admin' | 'report' | 'list'

