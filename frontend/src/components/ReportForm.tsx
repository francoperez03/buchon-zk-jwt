import { useState } from 'react'
import { useIdentity } from '../contexts/IdentityContext'
import { Group } from '@semaphore-protocol/group'
import { generateProof } from '@semaphore-protocol/proof'
import { getGroupRoot, getGroupMembers, uploadPayload, submitReport } from '../api/buchonApi'

export function ReportForm() {
  const { identity, hasIdentity } = useIdentity()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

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
      console.log('1️⃣ Obteniendo merkle root del grupo Worker...')
      const rootResponse = await getGroupRoot('Worker')
      if (!rootResponse.success || !rootResponse.data) {
        throw new Error('No se pudo obtener el merkle root')
      }
      const merkleRoot = rootResponse.data.merkleRoot
      console.log('✅ Merkle root:', merkleRoot)

      // PASO 2: Obtener todos los miembros del grupo
      console.log('2️⃣ Obteniendo miembros del grupo Worker...')
      const membersResponse = await getGroupMembers('Worker')
      if (!membersResponse.success || !membersResponse.data) {
        throw new Error('No se pudo obtener los miembros del grupo')
      }
      const members = membersResponse.data.members
      console.log(`✅ Miembros encontrados: ${members.length}`)

      if (members.length === 0) {
        throw new Error('El grupo Worker está vacío. Necesitas ser aprobado como Worker primero.')
      }

      // PASO 3: Recrear el grupo Semaphore con los miembros
      console.log('3️⃣ Recreando grupo Semaphore...')
      const group = new Group()
      for (const member of members) {
        group.addMember(BigInt(member))
      }
      console.log('✅ Grupo recreado con', group.size, 'miembros')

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
      console.log('4️⃣ Subiendo contenido a storage...')
      const uploadResponse = await uploadPayload(reportContent)
      if (!uploadResponse.success || !uploadResponse.data) {
        throw new Error('No se pudo subir el contenido')
      }
      const payloadCID = uploadResponse.data.cid
      console.log('✅ Contenido subido con CID:', payloadCID)

      // PASO 6: Generar prueba ZK
      console.log('5️⃣ Generando prueba Zero-Knowledge...')
      console.log('⏳ Esto puede tardar 10-30 segundos...')
      
      const externalNullifier = 'buchon:report:' + new Date().getFullYear()
      const signal = 'report'

      const fullProof = await generateProof(
        identity,
        group,
        externalNullifier,
        signal
      )

      console.log('✅ Prueba ZK generada!')

      // PASO 7: Enviar reporte con proof al backend
      console.log('6️⃣ Enviando reporte al backend...')
      const reportResponse = await submitReport({
        proof: fullProof.proof,
        merkleRoot: merkleRoot,
        nullifierHash: fullProof.nullifier.toString(),
        externalNullifier: externalNullifier,
        signal: signal,
        payloadCID: payloadCID
      })

      if (!reportResponse.success) {
        throw new Error(reportResponse.error?.message || 'Error al enviar reporte')
      }

      console.log('✅ Reporte enviado exitosamente!')
      setSuccess(true)
      setTitle('')
      setDescription('')

    } catch (err) {
      console.error('❌ Error:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  if (!hasIdentity) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">📢 Create Report</h2>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h3 className="font-semibold text-yellow-900 mb-2">
              ⚠️ Identidad requerida
            </h3>
            <p className="text-yellow-800">
              Necesitas crear una identidad Semaphore antes de enviar denuncias.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          📢 Crear Denuncia Anónima
        </h2>
        <p className="text-gray-600 mb-6">
          Tu identidad permanecerá anónima gracias a las pruebas de conocimiento cero (ZK proofs).
        </p>

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-green-900 mb-2">
              ✅ Denuncia enviada exitosamente
            </h3>
            <p className="text-green-800">
              Tu denuncia ha sido registrada de forma anónima. Puedes ver todas las denuncias en la pestaña "View Reports".
            </p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-red-900 mb-2">❌ Error</h3>
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Título */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Título de la denuncia
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Irregularidades en contrataciones"
              disabled={loading}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100"
              required
            />
          </div>

          {/* Descripción */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Descripción detallada
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe los hechos de manera detallada..."
              rows={8}
              disabled={loading}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100"
              required
            />
          </div>

          {/* Info sobre el proceso */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">🔒 Proceso de envío:</h4>
            <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1">
              <li>Se subirá el contenido cifrado a storage</li>
              <li>Se generará una prueba ZK de tu membresía (10-30 seg)</li>
              <li>Se enviará la denuncia con tu proof al backend</li>
              <li>Tu identidad permanecerá completamente anónima</li>
            </ol>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !title || !description}
            className="w-full bg-indigo-600 text-white px-6 py-4 rounded-lg font-medium hover:bg-indigo-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                Generando proof ZK... (puede tardar 30 seg)
              </span>
            ) : (
              '🚀 Generate Proof & Submit Report'
            )}
          </button>
        </form>

        {/* Información adicional */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-3">
            ℹ️ ¿Cómo funciona la privacidad?
          </h3>
          <ul className="text-sm text-gray-600 space-y-2">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>
                <strong>Zero-Knowledge Proof:</strong> Demuestras que eres un Worker sin revelar cuál eres
              </span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>
                <strong>Nullifier:</strong> Previene que envíes múltiples denuncias con la misma identity en el mismo período
              </span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>
                <strong>Anonymous:</strong> Nadie puede rastrear la denuncia hasta tu identidad, ni siquiera los admins
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

