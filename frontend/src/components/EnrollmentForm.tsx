import { useState } from 'react'
import { useIdentity } from '../contexts/IdentityContext'
import { enrollRequest } from '../api/buchonApi'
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

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          📝 Solicitar Enrollment
        </h2>
        <p className="text-gray-600 mb-6">
          Envía tu commitment para solicitar acceso a la plataforma. Un admin debe aprobar tu solicitud.
        </p>

        {!hasIdentity ? (
          // Sin identidad
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h3 className="font-semibold text-yellow-900 mb-2">
              ⚠️ Identidad requerida
            </h3>
            <p className="text-yellow-800 mb-4">
              Necesitas crear una identidad antes de enrollarte.
            </p>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault()
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="text-indigo-600 hover:text-indigo-800 font-medium"
            >
              → Ir a Identity Manager
            </a>
          </div>
        ) : enrollmentResult ? (
          // Ya enrollado
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="font-semibold text-green-900 mb-2">
                ✅ Enrollment Enviado
              </h3>
              <p className="text-green-800">
                Tu solicitud ha sido enviada correctamente. Espera a que un admin la apruebe.
              </p>
            </div>

            {/* User Info */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Tu Solicitud
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">User ID:</span>
                  <span className="font-mono text-gray-900">{enrollmentResult.user.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Estado:</span>
                  <span className={`font-medium ${
                    enrollmentResult.user.status === 'PENDING' ? 'text-yellow-600' :
                    enrollmentResult.user.status === 'APPROVED' ? 'text-green-600' :
                    'text-red-600'
                  }`}>
                    {enrollmentResult.user.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Rol solicitado:</span>
                  <span className="text-gray-900">{enrollmentResult.membership.role}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Commitment:</span>
                  <span className="font-mono text-gray-900">
                    {commitment?.slice(0, 12)}...{commitment?.slice(-8)}
                  </span>
                </div>
              </div>
            </div>

            {/* Próximos pasos */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2">📌 Próximos pasos:</h4>
              <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1">
                <li>Espera a que un admin revise tu solicitud</li>
                <li>El admin te aprobará como Worker, Reviewer o Admin</li>
                <li>Una vez aprobado, podrás crear denuncias con proofs ZK</li>
              </ol>
            </div>

            {/* Botón para refrescar */}
            <button
              onClick={() => setEnrollmentResult(null)}
              className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
            >
              ← Volver a enviar otra solicitud
            </button>
          </div>
        ) : (
          // Formulario
          <div className="space-y-6">
            {/* Commitment Display */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-2">
                Tu Commitment
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                Este identificador será registrado en el sistema (es público).
              </p>
              <div className="bg-white border border-gray-300 rounded p-3 font-mono text-sm break-all">
                {commitment}
              </div>
            </div>

            {/* Info */}
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
              <h4 className="font-semibold text-indigo-900 mb-2">ℹ️ ¿Qué es Enrollment?</h4>
              <p className="text-sm text-indigo-800">
                El enrollment es el proceso de registro inicial donde compartes tu commitment público.
                Un administrador revisará y aprobará tu solicitud, asignándote un rol en la plataforma.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 text-sm">
                  <strong>Error:</strong> {error}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={handleEnroll}
              disabled={loading}
              className="w-full bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? '⏳ Enviando...' : '📤 Request Enrollment'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

