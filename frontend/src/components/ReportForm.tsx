import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useIdentity } from '../contexts/IdentityContext'
import { Group } from '@semaphore-protocol/group'
import { generateProof } from '@semaphore-protocol/proof'
import { getGroupRoot, getGroupMembers, uploadPayload, submitReport } from '../api/buchonApi'
import { Card, CardTitle, CardDescription, Alert, Button, Input, Textarea, Tooltip } from './ui'
import { Confetti } from './animations/Confetti'

export function ReportForm() {
  const { identity, hasIdentity } = useIdentity()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [currentStep, setCurrentStep] = useState<string | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const progressRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  // Animación del progress bar
  useEffect(() => {
    if (loading && currentStep && progressRef.current) {
      gsap.from(progressRef.current, {
        scaleX: 0,
        transformOrigin: 'left',
        duration: 0.5,
        ease: 'power2.out'
      })
    }
  }, [loading, currentStep])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!identity) {
      setError('No tienes una identidad. Crea una primero.')
      return
    }

    if (!title || !description) {
      setError('Completa todos los campos')
      return
    }

    try {
      setLoading(true)
      setError(null)
      setSuccess(false)

      // PASO 1: Obtener merkle root actual del grupo Worker
      setCurrentStep('Obteniendo merkle root del grupo Worker...')
      const rootResponse = await getGroupRoot('Worker')
      if (!rootResponse.success || !rootResponse.data) {
        throw new Error('No se pudo obtener el merkle root')
      }
      const merkleRoot = rootResponse.data.merkleRoot

      // PASO 2: Obtener todos los miembros del grupo
      setCurrentStep('Obteniendo miembros del grupo Worker...')
      const membersResponse = await getGroupMembers('Worker')
      if (!membersResponse.success || !membersResponse.data) {
        throw new Error('No se pudo obtener los miembros del grupo')
      }
      const members = membersResponse.data.members

      if (members.length === 0) {
        throw new Error('El grupo Worker está vacío. Necesitas ser aprobado como Worker primero.')
      }

      // PASO 3: Recrear el grupo Semaphore con los miembros
      setCurrentStep('Recreando grupo Semaphore...')
      const group = new Group()
      for (const member of members) {
        group.addMember(BigInt(member))
      }

      // Verificar que nuestro commitment esté en el grupo
      const ourCommitment = identity.commitment.toString()
      if (!members.includes(ourCommitment)) {
        throw new Error('Tu identidad no está en el grupo Worker. Debes ser aprobado primero.')
      }

      // PASO 4: Preparar el contenido de la denuncia
      const reportContent = JSON.stringify({
        title,
        description,
        timestamp: new Date().toISOString()
      }, null, 2)

      // PASO 5: Subir contenido a storage
      setCurrentStep('Subiendo contenido a storage...')
      const uploadResponse = await uploadPayload(reportContent)
      if (!uploadResponse.success || !uploadResponse.data) {
        throw new Error('No se pudo subir el contenido')
      }
      const payloadCID = uploadResponse.data.cid

      // PASO 6: Generar prueba ZK
      setCurrentStep('Generando prueba Zero-Knowledge (puede tardar 30 seg)...')

      const externalNullifier = 'buchon:report:' + new Date().getFullYear()
      const signal = 'report'

      const fullProof = await generateProof(
        identity,
        group,
        externalNullifier,
        signal
      )

      // PASO 7: Enviar reporte con proof al backend
      setCurrentStep('Enviando reporte al backend...')
      const reportResponse = await submitReport({
        proof: fullProof.points,
        merkleTreeDepth: fullProof.merkleTreeDepth,
        merkleRoot: fullProof.merkleTreeRoot,
        nullifierHash: fullProof.nullifier,
        externalNullifier: fullProof.scope,
        signal: fullProof.message,
        payloadCID: payloadCID
      })

      if (!reportResponse.success) {
        throw new Error(reportResponse.error?.message || 'Error al enviar reporte')
      }

      setSuccess(true)
      setShowConfetti(true)
      setTitle('')
      setDescription('')
      setCurrentStep(null)

      // Celebración de éxito
      if (formRef.current) {
        gsap.from(formRef.current, {
          scale: 0.95,
          duration: 0.5,
          ease: 'back.out(2)'
        })
      }

    } catch (err) {
      console.error('❌ Error:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
      setCurrentStep(null)
    } finally {
      setLoading(false)
    }
  }

  if (!hasIdentity) {
    return (
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardTitle>
            <span aria-hidden="true">📢</span> Crear Denuncia Anónima
          </CardTitle>
          <div className="mt-6">
            <Alert variant="warning" title="Identidad requerida">
              <p className="mb-3">Necesitas crear una identidad Semaphore antes de enviar denuncias.</p>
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
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Confetti trigger={showConfetti} onComplete={() => setShowConfetti(false)} />

      <Card className="bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <CardTitle>
          <span aria-hidden="true">📢</span> Crear Denuncia Anónima
        </CardTitle>
        <CardDescription>
          Tu identidad permanecerá anónima gracias a las pruebas de conocimiento cero (ZK proofs)
        </CardDescription>

        {success && (
          <Alert variant="success" title="Denuncia enviada exitosamente" onClose={() => setSuccess(false)} className="mt-6">
            <p className="text-sm">
              Tu denuncia ha sido registrada de forma anónima. Puedes ver todas las denuncias en la pestaña "View Reports".
            </p>
          </Alert>
        )}

        {error && (
          <Alert variant="error" title="Error" onClose={() => setError(null)} className="mt-6">
            {error}
          </Alert>
        )}

        <form ref={formRef} onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Título */}
          <Input
            label="Título de la denuncia"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej: Irregularidades en contrataciones"
            disabled={loading}
            required
            helperText="Un título descriptivo que resuma el problema"
            maxLength={100}
          />

          {/* Descripción */}
          <Textarea
            label="Descripción detallada"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe los hechos de manera detallada..."
            rows={8}
            disabled={loading}
            required
            helperText="Proporciona todos los detalles relevantes de manera clara"
            showCharCount
            maxChars={5000}
          />

          {/* Info sobre el proceso */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-lg p-5">
            <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
              <span aria-hidden="true">🔒</span>
              <span>Proceso de envío seguro:</span>
            </h4>
            <ol className="list-decimal list-inside text-sm text-blue-800 space-y-2" role="list">
              <li className="flex items-start">
                <span className="mr-2">1.</span>
                <span>Se cifrará y subirá el contenido al almacenamiento seguro</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">2.</span>
                <span>Se generará una prueba ZK de tu membresía (10-30 segundos)</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">3.</span>
                <span>Se enviará la denuncia verificada al backend</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">4.</span>
                <span className="font-semibold">Tu identidad permanecerá completamente anónima</span>
              </li>
            </ol>
          </div>

          {/* Progreso durante generación */}
          {loading && currentStep && (
            <div ref={progressRef} className="bg-gradient-to-r from-indigo-100 to-purple-100 border-2 border-indigo-300 rounded-lg p-5 overflow-hidden relative">
              <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 progress-bar" style={{ width: '100%' }} />
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" role="status" aria-label="Procesando"></div>
                <div className="flex-1">
                  <p className="font-semibold text-indigo-900 mb-1">Procesando...</p>
                  <p className="text-sm text-indigo-700">{currentStep}</p>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading || !title || !description}
            isLoading={loading}
            icon={!loading ? '🚀' : undefined}
            size="lg"
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            aria-label="Generar proof y enviar denuncia"
          >
            {loading ? 'Generando proof ZK...' : 'Generar Proof & Enviar Denuncia'}
          </Button>
        </form>

        {/* Información adicional */}
        <div className="mt-8 pt-6 border-t-2 border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span aria-hidden="true">ℹ️</span>
            <span>¿Cómo funciona la privacidad?</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-200 rounded-lg p-4">
              <div className="flex items-start gap-2 mb-2">
                <span className="text-2xl" aria-hidden="true">🔐</span>
                <div>
                  <h4 className="font-bold text-purple-900">Zero-Knowledge Proof</h4>
                  <p className="text-sm text-purple-800 mt-1">
                    Demuestras que eres un Worker sin revelar cuál eres
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-amber-100 border-2 border-amber-200 rounded-lg p-4">
              <div className="flex items-start gap-2 mb-2">
                <span className="text-2xl" aria-hidden="true">🔑</span>
                <div>
                  <h4 className="font-bold text-amber-900">Nullifier</h4>
                  <Tooltip content="Previene que envíes múltiples denuncias con la misma identity en el mismo período">
                    <p className="text-sm text-amber-800 mt-1 cursor-help border-b border-dashed border-amber-600">
                      Previene doble-reporte sin identificarte
                    </p>
                  </Tooltip>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-2 mb-2">
                <span className="text-2xl" aria-hidden="true">👤</span>
                <div>
                  <h4 className="font-bold text-green-900">Anonymous</h4>
                  <p className="text-sm text-green-800 mt-1">
                    Nadie puede rastrear la denuncia hasta tu identidad
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
