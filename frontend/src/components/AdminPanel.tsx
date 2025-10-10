import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { getPendingUsers, approveUser, rejectUser } from '../api/buchonApi'
import { Card, CardTitle, CardDescription, Alert, Button, Badge, Tooltip } from './ui'
import { Confetti } from './animations/Confetti'
import type { UserShell, Membership } from '../types'

export function AdminPanel() {
  const [loading, setLoading] = useState(false)
  const [pendingUsers, setPendingUsers] = useState<Array<{ user: UserShell; membership: Membership }>>([])
  const [error, setError] = useState<string | null>(null)
  const [selectedRoles, setSelectedRoles] = useState<Record<string, 'Worker' | 'Reviewer' | 'Admin'>>({})
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const cardsRef = useRef<HTMLDivElement>(null)

  const loadPendingUsers = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await getPendingUsers()
      if (response.success && response.data) {
        setPendingUsers(response.data)
        // Initialize selected roles
        const roles: Record<string, 'Worker' | 'Reviewer' | 'Admin'> = {}
        response.data.forEach(({ user }) => {
          roles[user.id] = 'Worker'
        })
        setSelectedRoles(roles)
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

  const handleApprove = async (userId: string, event: React.MouseEvent) => {
    try {
      setError(null)
      setSuccessMessage(null)
      const role = selectedRoles[userId]

      // Animación del botón
      const button = event.currentTarget as HTMLElement
      gsap.to(button, {
        scale: 1.2,
        duration: 0.3,
        ease: 'back.out(2)',
        onComplete: () => {
          gsap.to(button, { scale: 1, duration: 0.2 })
        }
      })

      await approveUser(userId, role)
      setSuccessMessage(`Usuario aprobado como ${role}!`)
      setShowConfetti(true)
      setTimeout(() => setSuccessMessage(null), 3000)
      loadPendingUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al aprobar')
    }
  }

  const handleReject = async (userId: string) => {
    if (!confirm('¿Estás seguro de rechazar este usuario?')) return

    try {
      setError(null)
      setSuccessMessage(null)
      await rejectUser(userId)
      setSuccessMessage('Usuario rechazado')
      setTimeout(() => setSuccessMessage(null), 3000)
      loadPendingUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al rechazar')
    }
  }

  // Animación de stagger para las cards
  useEffect(() => {
    if (pendingUsers.length > 0 && cardsRef.current) {
      const cards = cardsRef.current.querySelectorAll('.user-card')
      gsap.from(cards, {
        opacity: 0,
        y: 50,
        stagger: 0.1,
        duration: 0.6,
        ease: 'power3.out'
      })
    }
  }, [pendingUsers])

  return (
    <div className="max-w-6xl mx-auto">
      <Confetti trigger={showConfetti} onComplete={() => setShowConfetti(false)} />

      <Card>
        <div className="flex justify-between items-start mb-6">
          <div>
            <CardTitle>
              <span aria-hidden="true">👨‍💼</span> Panel de Administración
            </CardTitle>
            <CardDescription>
              Gestiona solicitudes de enrollment y asigna roles a los usuarios
            </CardDescription>
          </div>
          <Button
            onClick={(e) => {
              const btn = e.currentTarget
              gsap.to(btn.querySelector('span[aria-hidden="true"]'), {
                rotation: 360,
                duration: 0.6,
                ease: 'power2.inOut'
              })
              loadPendingUsers()
            }}
            disabled={loading}
            isLoading={loading}
            variant="secondary"
            size="sm"
            icon={!loading ? '🔄' : undefined}
            aria-label="Refrescar lista de usuarios"
          >
            Refrescar
          </Button>
        </div>

        {successMessage && (
          <Alert variant="success" onClose={() => setSuccessMessage(null)} className="mb-6">
            {successMessage}
          </Alert>
        )}

        {error && (
          <Alert variant="error" title="Error" onClose={() => setError(null)} className="mb-6">
            {error}
          </Alert>
        )}

        {loading && pendingUsers.length === 0 ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto" role="status" aria-label="Cargando"></div>
            <p className="text-gray-600 mt-4">Cargando usuarios pendientes...</p>
          </div>
        ) : pendingUsers.length === 0 ? (
          <div className="text-center py-12 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg border border-indigo-100">
            <div className="text-6xl mb-4" aria-hidden="true">✨</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No hay usuarios pendientes
            </h3>
            <p className="text-gray-600">
              Todos los usuarios han sido procesados
            </p>
          </div>
        ) : (
          <div ref={cardsRef} className="space-y-4">
            {pendingUsers.map(({ user, membership }) => (
              <div
                key={user.id}
                className="user-card bg-gradient-to-r from-gray-50 to-indigo-50 border-2 border-indigo-200 rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <h3 className="font-semibold text-lg text-gray-900">
                        Usuario: {user.id.slice(0, 8)}
                      </h3>
                      <Badge variant="warning" icon="⏳">
                        {user.status}
                      </Badge>
                    </div>

                    <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="bg-white bg-opacity-60 rounded-lg p-3 border border-indigo-100">
                        <dt className="text-gray-600 mb-1 flex items-center gap-1">
                          <span>Commitment:</span>
                          <Tooltip content="Identificador público del usuario en el grupo Semaphore">
                            <span className="inline-flex items-center justify-center w-4 h-4 text-xs text-indigo-600 border border-indigo-400 rounded-full cursor-help" tabIndex={0}>
                              ?
                            </span>
                          </Tooltip>
                        </dt>
                        <dd className="font-mono text-xs text-gray-900 break-all">
                          {membership.commitment.slice(0, 24)}...{membership.commitment.slice(-16)}
                        </dd>
                      </div>

                      <div className="bg-white bg-opacity-60 rounded-lg p-3 border border-indigo-100">
                        <dt className="text-gray-600 mb-1">Rol solicitado:</dt>
                        <dd>
                          <Badge variant="info" icon="👤">
                            {membership.role}
                          </Badge>
                        </dd>
                      </div>

                      <div className="bg-white bg-opacity-60 rounded-lg p-3 border border-indigo-100">
                        <dt className="text-gray-600 mb-1">Fecha de solicitud:</dt>
                        <dd className="text-gray-900">
                          {new Date(user.createdAt).toLocaleString('es-ES', {
                            dateStyle: 'medium',
                            timeStyle: 'short'
                          })}
                        </dd>
                      </div>

                      <div className="bg-white bg-opacity-60 rounded-lg p-3 border border-indigo-100">
                        <dt className="text-gray-600 mb-1">User ID:</dt>
                        <dd className="font-mono text-xs text-gray-900">
                          {user.id}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex flex-col gap-3 min-w-[180px]">
                    <div>
                      <label
                        htmlFor={`role-${user.id}`}
                        className="block text-sm font-medium text-gray-700 mb-2"
                      >
                        Asignar como:
                      </label>
                      <select
                        id={`role-${user.id}`}
                        value={selectedRoles[user.id] || 'Worker'}
                        onChange={(e) => setSelectedRoles({
                          ...selectedRoles,
                          [user.id]: e.target.value as 'Worker' | 'Reviewer' | 'Admin'
                        })}
                        className="w-full border-2 border-indigo-300 rounded-lg px-3 py-2 text-sm font-medium bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        aria-label={`Seleccionar rol para usuario ${user.id}`}
                      >
                        <option value="Worker">👷 Worker</option>
                        <option value="Reviewer">👀 Reviewer</option>
                        <option value="Admin">👨‍💼 Admin</option>
                      </select>
                    </div>

                    <Button
                      onClick={(e) => handleApprove(user.id, e)}
                      variant="primary"
                      size="sm"
                      icon="✅"
                      className="w-full bg-green-600 hover:bg-green-700 active:bg-green-800"
                      aria-label={`Aprobar usuario como ${selectedRoles[user.id]}`}
                    >
                      Aprobar
                    </Button>

                    <Button
                      onClick={() => handleReject(user.id)}
                      variant="destructive"
                      size="sm"
                      icon="❌"
                      className="w-full"
                      aria-label={`Rechazar solicitud de usuario ${user.id}`}
                    >
                      Rechazar
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span aria-hidden="true">ℹ️</span>
            <span>Roles disponibles:</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl" aria-hidden="true">👷</span>
                <span className="font-bold text-blue-900">Worker</span>
              </div>
              <p className="text-sm text-blue-800">
                Puede crear denuncias anónimas con proofs ZK
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl" aria-hidden="true">👀</span>
                <span className="font-bold text-purple-900">Reviewer</span>
              </div>
              <p className="text-sm text-purple-800">
                Puede ver, asignar y cerrar casos de denuncias
              </p>
            </div>

            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-2 border-indigo-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl" aria-hidden="true">👨‍💼</span>
                <span className="font-bold text-indigo-900">Admin</span>
              </div>
              <p className="text-sm text-indigo-800">
                Puede aprobar usuarios y gestionar la plataforma
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
