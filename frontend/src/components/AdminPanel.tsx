import { useState, useEffect } from 'react'
import { getPendingUsers, approveUser, rejectUser } from '../api/buchonApi'
import type { UserShell, Membership } from '../types'

export function AdminPanel() {
  const [loading, setLoading] = useState(false)
  const [pendingUsers, setPendingUsers] = useState<Array<{ user: UserShell; membership: Membership }>>([])
  const [error, setError] = useState<string | null>(null)

  const loadPendingUsers = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await getPendingUsers()
      if (response.success && response.data) {
        setPendingUsers(response.data)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar usuarios')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPendingUsers()
  }, [])

  const handleApprove = async (userId: string, role: 'Worker' | 'Reviewer' | 'Admin') => {
    try {
      setError(null)
      await approveUser(userId, role)
      alert(`Usuario aprobado como ${role}!`)
      loadPendingUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al aprobar')
    }
  }

  const handleReject = async (userId: string) => {
    if (!confirm('¿Estás seguro de rechazar este usuario?')) return

    try {
      setError(null)
      await rejectUser(userId)
      alert('Usuario rechazado')
      loadPendingUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al rechazar')
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              👨‍💼 Admin Panel
            </h2>
            <p className="text-gray-600 mt-1">
              Gestiona solicitudes de enrollment y asigna roles
            </p>
          </div>
          <button
            onClick={loadPendingUsers}
            disabled={loading}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition disabled:bg-gray-400"
          >
            {loading ? '⏳ Cargando...' : '🔄 Refrescar'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800 text-sm">
              <strong>Error:</strong> {error}
            </p>
          </div>
        )}

        {loading && pendingUsers.length === 0 ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="text-gray-600 mt-4">Cargando usuarios pending...</p>
          </div>
        ) : pendingUsers.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">✨</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No hay usuarios pending
            </h3>
            <p className="text-gray-600">
              Todos los usuarios han sido procesados
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingUsers.map(({ user, membership }) => (
              <div
                key={user.id}
                className="bg-gray-50 border border-gray-200 rounded-lg p-6"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h3 className="font-semibold text-gray-900">
                        Usuario: {user.id}
                      </h3>
                      <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">
                        {user.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Commitment:</span>
                        <p className="font-mono text-gray-900 mt-1 text-xs break-all">
                          {membership.commitment.slice(0, 20)}...{membership.commitment.slice(-16)}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Rol solicitado:</span>
                        <p className="font-medium text-gray-900 mt-1">
                          {membership.role}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Creado:</span>
                        <p className="text-gray-900 mt-1">
                          {new Date(user.createdAt).toLocaleString('es-ES')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="ml-6 flex flex-col space-y-2">
                    <select
                      id={`role-${user.id}`}
                      defaultValue="Worker"
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="Worker">Worker</option>
                      <option value="Reviewer">Reviewer</option>
                      <option value="Admin">Admin</option>
                    </select>

                    <button
                      onClick={() => {
                        const select = document.getElementById(`role-${user.id}`) as HTMLSelectElement
                        const role = select.value as 'Worker' | 'Reviewer' | 'Admin'
                        handleApprove(user.id, role)
                      }}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition"
                    >
                      ✅ Approve
                    </button>

                    <button
                      onClick={() => handleReject(user.id)}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition"
                    >
                      ❌ Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-3">ℹ️ Roles disponibles:</h3>
          <ul className="text-sm text-gray-600 space-y-2">
            <li className="flex items-start">
              <span className="font-medium text-gray-900 w-24">Worker:</span>
              <span>Puede crear denuncias anónimas con proofs ZK</span>
            </li>
            <li className="flex items-start">
              <span className="font-medium text-gray-900 w-24">Reviewer:</span>
              <span>Puede ver, asignar y cerrar casos de denuncias</span>
            </li>
            <li className="flex items-start">
              <span className="font-medium text-gray-900 w-24">Admin:</span>
              <span>Puede aprobar usuarios y gestionar la plataforma</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

