import { useState } from 'react'
import { useIdentity } from '../contexts/IdentityContext'
import { enrollRequest } from '../api/buchonApi'
import { Card, CardTitle, CardDescription, Alert, Button, Badge, Tooltip } from './ui'
import type { UserShell, Membership } from '../types'

export function EnrollmentForm() {
  const { commitment, hasIdentity } = useIdentity()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [enrollmentResult, setEnrollmentResult] = useState<{
    user: UserShell
    membership: Membership
  } | null>(null)

  const handleEnroll = async () => {
    if (!commitment) {
      setError('No tienes un commitment. Crea una identidad primero.')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const response = await enrollRequest(commitment)

      if (response.success && response.data) {
        setEnrollmentResult(response.data)
      } else {
        setError(response.error?.message || 'Error al enrollar')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="warning" icon="⏳">Pendiente</Badge>
      case 'APPROVED':
        return <Badge variant="success" icon="✓">Aprobado</Badge>
      case 'REJECTED':
        return <Badge variant="error" icon="✕">Rechazado</Badge>
      default:
        return <Badge variant="neutral">{status}</Badge>
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardTitle>
          <span aria-hidden="true">📝</span> Solicitar Enrollment
        </CardTitle>
        <CardDescription>
          Envía tu commitment para solicitar acceso a la plataforma. Un admin debe aprobar tu solicitud.
        </CardDescription>

        {!hasIdentity ? (
          <div className="mt-6">
            <Alert variant="warning" title="Identidad requerida">
              <p className="mb-3">Necesitas crear una identidad antes de enrollarte.</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Ir a gestor de identidad"
              >
                → Ir a Gestor de Identidad
              </Button>
            </Alert>
          </div>
        ) : enrollmentResult ? (
          <div className="mt-6 space-y-6">
            <Alert variant="success" title="Enrollment Enviado">
              Tu solicitud ha sido enviada correctamente. Espera a que un admin la apruebe.
            </Alert>

            {/* User Info */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Tu Solicitud
              </h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <dt className="text-gray-600">User ID:</dt>
                  <dd className="font-mono text-gray-900">{enrollmentResult.user.id}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-gray-600">Estado:</dt>
                  <dd>{getStatusBadge(enrollmentResult.user.status)}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-gray-600">
                    <Tooltip content="El rol determina qué acciones puedes realizar en la plataforma">
                      <span className="cursor-help border-b border-dashed border-gray-400">
                        Rol solicitado:
                      </span>
                    </Tooltip>
                  </dt>
                  <dd>
                    <Badge variant="info">{enrollmentResult.membership.role}</Badge>
                  </dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-gray-600">Commitment:</dt>
                  <dd className="font-mono text-gray-900 text-xs">
                    {commitment?.slice(0, 12)}...{commitment?.slice(-8)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Próximos pasos */}
            <Alert variant="info" title="Próximos pasos">
              <ol className="list-decimal list-inside text-sm space-y-1" role="list">
                <li>Espera a que un admin revise tu solicitud</li>
                <li>El admin te aprobará como Worker, Reviewer o Admin</li>
                <li>Una vez aprobado, podrás crear denuncias con proofs ZK</li>
              </ol>
            </Alert>

            {/* Botón para refrescar */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEnrollmentResult(null)}
              aria-label="Volver a enviar otra solicitud"
            >
              ← Volver a enviar otra solicitud
            </Button>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Commitment Display */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-semibold text-gray-900">
                  Tu Commitment
                </h3>
                <Tooltip content="Este es tu identificador público que será registrado en el sistema. No revela tu identidad real.">
                  <span
                    className="inline-flex items-center justify-center w-5 h-5 text-xs text-gray-600 border border-gray-400 rounded-full cursor-help"
                    aria-label="Más información sobre commitment"
                    tabIndex={0}
                  >
                    ?
                  </span>
                </Tooltip>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Este identificador será registrado en el sistema (es público).
              </p>
              <div className="bg-white border border-gray-300 rounded p-3 font-mono text-sm break-all">
                {commitment}
              </div>
            </div>

            {/* Info */}
            <Alert variant="info" title="¿Qué es Enrollment?">
              <p className="text-sm">
                El enrollment es el proceso de registro inicial donde compartes tu commitment público.
                Un administrador revisará y aprobará tu solicitud, asignándote un rol en la plataforma.
              </p>
            </Alert>

            {/* Error */}
            {error && (
              <Alert variant="error" title="Error" onClose={() => setError(null)}>
                {error}
              </Alert>
            )}

            {/* Submit Button */}
            <Button
              onClick={handleEnroll}
              disabled={loading}
              isLoading={loading}
              icon={!loading ? '📤' : undefined}
              size="lg"
              className="w-full"
              aria-label="Solicitar enrollment"
            >
              {loading ? 'Enviando...' : 'Solicitar Enrollment'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}
