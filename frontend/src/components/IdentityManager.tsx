import { useIdentity } from '../contexts/IdentityContext'

export function IdentityManager() {
  const { identity, commitment, createIdentity, clearIdentity, hasIdentity } = useIdentity()

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          🔐 Identity Manager
        </h2>
        <p className="text-gray-600 mb-6">
          Gestiona tu identidad Semaphore para interactuar con la plataforma de forma anónima.
        </p>

        {!hasIdentity ? (
          // No hay identity
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-yellow-900 mb-2">
              ⚠️ No tienes una identidad creada
            </h3>
            <p className="text-yellow-800 mb-4">
              Necesitas crear una identidad Semaphore para poder enrollarte y usar la plataforma.
            </p>
            <button
              onClick={createIdentity}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition"
            >
              ✨ Create New Identity
            </button>
          </div>
        ) : (
          // Hay identity
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="font-semibold text-green-900 mb-2">
                ✅ Identity Created
              </h3>
              <p className="text-green-800 mb-4">
                Tu identidad está guardada localmente en el navegador.
              </p>
            </div>

            {/* Commitment */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-2">
                Identity Commitment
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                Este es tu identificador público. Se usa para enrollarte sin revelar tu identidad.
              </p>
              <div className="bg-white border border-gray-300 rounded p-3 font-mono text-sm break-all">
                {commitment}
              </div>
              <button
                onClick={() => {
                  if (commitment) {
                    navigator.clipboard.writeText(commitment)
                    alert('Commitment copiado al portapapeles!')
                  }
                }}
                className="mt-3 text-indigo-600 hover:text-indigo-800 text-sm font-medium"
              >
                📋 Copy to Clipboard
              </button>
            </div>

            {/* Identity Details */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-3">
                Identity Details
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Commitment:</span>
                  <span className="font-mono text-gray-900">
                    {commitment?.slice(0, 10)}...{commitment?.slice(-8)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Storage:</span>
                  <span className="text-gray-900">localStorage</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Protocol:</span>
                  <span className="text-gray-900">Semaphore v4</span>
                </div>
              </div>
            </div>

            {/* Warning sobre privacidad */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>💡 Nota:</strong> Tu identidad completa (trapdoor, nullifier) solo existe en tu navegador. 
                Nunca se envía al servidor. Solo el commitment es público.
              </p>
            </div>

            {/* Danger Zone */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <h3 className="font-semibold text-red-900 mb-2">
                ⚠️ Danger Zone
              </h3>
              <p className="text-sm text-red-800 mb-4">
                Eliminar tu identidad es permanente. Perderás acceso a todas las acciones realizadas con esta identidad.
              </p>
              <button
                onClick={() => {
                  if (confirm('¿Estás seguro? Esta acción no se puede deshacer.')) {
                    clearIdentity()
                  }
                }}
                className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition"
              >
                🗑️ Delete Identity
              </button>
            </div>
          </div>
        )}

        {/* Información adicional */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-3">
            ℹ️ ¿Qué es una identidad Semaphore?
          </h3>
          <ul className="text-sm text-gray-600 space-y-2">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>
                <strong>Compromiso (Commitment):</strong> Tu identificador público que se registra en el grupo
              </span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>
                <strong>Trapdoor & Nullifier:</strong> Claves privadas que solo tú conoces
              </span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>
                <strong>Zero-Knowledge Proofs:</strong> Pruebas que demuestran tu membresía sin revelar tu identidad
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

