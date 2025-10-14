import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useIdentity } from '../contexts/IdentityContext'
import { Card, CardTitle, CardDescription, Alert, Button, Tooltip } from './ui'
import { Confetti } from './animations/Confetti'

export function IdentityManager() {
  const { commitment, createIdentity, clearIdentity, hasIdentity } = useIdentity()
  const [copied, setCopied] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const alertRef = useRef<HTMLDivElement>(null)

  const handleCopy = async () => {
    if (commitment) {
      await navigator.clipboard.writeText(commitment)
      setCopied(true)

      // Animación de copiado exitoso
      if (buttonRef.current) {
        gsap.timeline()
          .to(buttonRef.current, { scale: 1.1, duration: 0.2 })
          .to(buttonRef.current, { scale: 1, duration: 0.2 })
      }

      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleCreateIdentity = () => {
    createIdentity()
    setShowConfetti(true)
  }

  // Animación de entrada del alert cuando se crea identidad
  useEffect(() => {
    if (hasIdentity && alertRef.current) {
      gsap.from(alertRef.current, {
        opacity: 0,
        y: -30,
        duration: 0.6,
        ease: 'back.out(2)'
      })
    }
  }, [hasIdentity])

  return (
    <div className="max-w-2xl mx-auto">
      <Confetti trigger={showConfetti} onComplete={() => setShowConfetti(false)} />

      <Card>
        <CardTitle>
          <span aria-hidden="true">🔐</span> Gestor de Identidad
        </CardTitle>
        <CardDescription>
          Gestiona tu identidad Semaphore para interactuar con la plataforma de forma anónima.
        </CardDescription>

        {!hasIdentity ? (
          <div className="mt-6 space-y-4">
            <Alert variant="warning" title="No tienes una identidad creada">
              Necesitas crear una identidad Semaphore para poder enrollarte y usar la plataforma.
            </Alert>

            <Button
              onClick={handleCreateIdentity}
              icon="✨"
              size="lg"
              className="w-full pulse-button"
              aria-label="Crear nueva identidad"
              onMouseEnter={(e) => {
                gsap.to(e.currentTarget, {
                  scale: 1.05,
                  boxShadow: '0 10px 25px rgba(79, 70, 229, 0.4)',
                  duration: 0.3
                })
              }}
              onMouseLeave={(e) => {
                gsap.to(e.currentTarget, {
                  scale: 1,
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                  duration: 0.3
                })
              }}
            >
              Crear Nueva Identidad
            </Button>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div ref={alertRef}>
              <Alert variant="success" title="Identidad Creada">
                Tu identidad está guardada localmente en el navegador.
              </Alert>
            </div>

            {/* Commitment */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-semibold text-gray-900">
                  Commitment de Identidad
                </h3>
                <Tooltip content="Tu commitment es tu identificador público. Se usa para enrollarte sin revelar tu identidad real.">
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
                Este es tu identificador público en el grupo Semaphore.
              </p>
              <div className="bg-white border border-gray-300 rounded p-3 font-mono text-sm break-all">
                {commitment}
              </div>
              <button
                ref={buttonRef}
                onClick={handleCopy}
                className="mt-3 inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed bg-transparent text-gray-700 hover:bg-gray-100 active:bg-gray-200 disabled:text-gray-400 px-4 py-2 text-sm"
                aria-label="Copiar commitment al portapapeles"
              >
                {copied ? '✓ Copiado' : '📋 Copiar al Portapapeles'}
              </button>
            </div>

            {/* Identity Details */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-3">
                Detalles de Identidad
              </h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-600">Commitment:</dt>
                  <dd className="font-mono text-gray-900">
                    {commitment?.slice(0, 10)}...{commitment?.slice(-8)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Almacenamiento:</dt>
                  <dd className="text-gray-900">localStorage</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Protocolo:</dt>
                  <dd className="text-gray-900">Semaphore v4</dd>
                </div>
              </dl>
            </div>

            {/* Privacy Note */}
            <Alert variant="info">
              <p className="text-sm">
                <strong>Nota:</strong> Tu identidad completa (trapdoor, nullifier) solo existe en tu navegador.
                Nunca se envía al servidor. Solo el commitment es público.
              </p>
            </Alert>

            {/* Danger Zone */}
            <Alert variant="error" title="Zona de Peligro">
              <p className="text-sm mb-4">
                Eliminar tu identidad es permanente. Perderás acceso a todas las acciones realizadas con esta identidad.
              </p>
              <Button
                onClick={() => {
                  if (confirm('¿Estás seguro? Esta acción no se puede deshacer.')) {
                    clearIdentity()
                  }
                }}
                variant="destructive"
                icon="🗑️"
                size="sm"
                aria-label="Eliminar mi identidad permanentemente"
              >
                Eliminar Identidad
              </Button>
            </Alert>
          </div>
        )}

        {/* Información adicional */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-3">
            <span aria-hidden="true">ℹ️</span> ¿Qué es una identidad Semaphore?
          </h3>
          <ul className="text-sm text-gray-600 space-y-2" role="list">
            <li className="flex items-start">
              <span className="mr-2" aria-hidden="true">•</span>
              <span>
                <strong>Commitment:</strong> Tu identificador público que se registra en el grupo
              </span>
            </li>
            <li className="flex items-start">
              <span className="mr-2" aria-hidden="true">•</span>
              <span>
                <strong>Trapdoor & Nullifier:</strong> Claves privadas que solo tú conoces
              </span>
            </li>
            <li className="flex items-start">
              <span className="mr-2" aria-hidden="true">•</span>
              <span>
                <strong>Zero-Knowledge Proofs:</strong> Pruebas que demuestran tu membresía sin revelar tu identidad
              </span>
            </li>
          </ul>
        </div>
      </Card>
    </div>
  )
}
