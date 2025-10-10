import axios from 'axios'
import type {
  ApiResponse,
  EnrollRequestDto,
  ApproveUserDto,
  SubmitReportDto,
  UserShell,
  Membership,
  Case,
  GroupState
} from '../types'

const API_BASE_URL = 'http://localhost:3000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000 // 30 segundos (proofs ZK pueden tardar)
})

// ===================================
// ENROLLMENT ENDPOINTS
// ===================================

export async function enrollRequest(identityCommitment: string) {
  const dto: EnrollRequestDto = { identityCommitment }
  const response = await api.post<ApiResponse<{ user: UserShell; membership: Membership }>>(
    '/enroll/request',
    dto
  )
  return response.data
}

// ===================================
// ADMIN ENDPOINTS
// ===================================

export async function getPendingUsers() {
  const response = await api.get<ApiResponse<Array<{ user: UserShell; membership: Membership }>>>(
    '/admin/users/pending'
  )
  return response.data
}

export async function approveUser(userId: string, role: 'Worker' | 'Reviewer' | 'Admin') {
  const dto: ApproveUserDto = { userId, role }
  const response = await api.post<ApiResponse<{ user: UserShell; membership: Membership }>>(
    '/admin/users/approve',
    dto
  )
  return response.data
}

export async function rejectUser(userId: string) {
  const response = await api.post<ApiResponse<UserShell>>(
    `/admin/users/${userId}/reject`
  )
  return response.data
}

export async function changeUserRole(userId: string, role: 'Worker' | 'Reviewer' | 'Admin') {
  const response = await api.post<ApiResponse<Membership>>(
    `/admin/users/${userId}/role`,
    { role }
  )
  return response.data
}

// ===================================
// GROUP ENDPOINTS
// ===================================

export async function getGroupRoot(role: 'Worker' | 'Reviewer' | 'Admin') {
  const response = await api.get<ApiResponse<{ role: string; merkleRoot: string }>>(
    `/group/root/${role}`
  )
  return response.data
}

export async function getGroupState(role: 'Worker' | 'Reviewer' | 'Admin') {
  const response = await api.get<ApiResponse<GroupState>>(
    `/group/state/${role}`
  )
  return response.data
}

export async function getGroupMembers(role: 'Worker' | 'Reviewer' | 'Admin') {
  const response = await api.get<ApiResponse<{ role: string; members: string[] }>>(
    `/group/members/${role}`
  )
  return response.data
}

export async function listGroups() {
  const response = await api.get<ApiResponse<GroupState[]>>('/group/all')
  return response.data
}

// ===================================
// REPORT ENDPOINTS
// ===================================

export async function uploadPayload(content: string) {
  const response = await api.post<ApiResponse<{ cid: string }>>(
    '/reports/upload',
    { content }
  )
  return response.data
}

export async function submitReport(dto: SubmitReportDto) {
  const response = await api.post<ApiResponse<Case>>(
    '/reports',
    dto
  )
  return response.data
}

export async function listReports() {
  const response = await api.get<ApiResponse<Case[]>>('/reports/list')
  return response.data
}

export async function getCase(caseId: string) {
  const response = await api.get<ApiResponse<Case>>(`/reports/${caseId}`)
  return response.data
}

export async function getCaseContent(caseId: string) {
  const response = await api.get<ApiResponse<{ content: string }>>(
    `/reports/${caseId}/content`
  )
  return response.data
}

export async function assignCase(caseId: string, reviewerId: string) {
  const response = await api.post<ApiResponse<Case>>(
    `/reports/${caseId}/assign`,
    { reviewerId }
  )
  return response.data
}

export async function closeCase(caseId: string, resolution: 'RESOLVED' | 'REJECTED', note?: string) {
  const response = await api.post<ApiResponse<Case>>(
    `/reports/${caseId}/close`,
    { resolution, note }
  )
  return response.data
}

// ===================================
// ERROR HANDLER
// ===================================

// Interceptor para manejar errores globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Error del servidor (4xx, 5xx)
      console.error('API Error:', error.response.data)
      const apiError = error.response.data as ApiResponse
      if (apiError.error) {
        throw new Error(apiError.error.message || 'Error en la API')
      }
    } else if (error.request) {
      // Error de red
      console.error('Network Error:', error.message)
      throw new Error('Error de conexión. Verifica que el backend esté corriendo.')
    } else {
      console.error('Error:', error.message)
      throw error
    }
    throw error
  }
)

export default api

