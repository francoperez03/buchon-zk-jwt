import { useState, useEffect } from 'react'
import { listReports, getCaseContent } from '../api/buchonApi'
import type { Case } from '../types'

export function ReportsList() {
  const [loading, setLoading] = useState(false)
  const [reports, setReports] = useState<Case[]>([])
  const [error, setError] = useState<string | null>(null)
  const [viewingContent, setViewingContent] = useState<{ caseId: string; content: string } | null>(null)

  const loadReports = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await listReports()
      if (response.success && response.data) {
        setReports(response.data)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar reports')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  const handleViewContent = async (caseId: string) => {
    try {
      const response = await getCaseContent(caseId)
      if (response.success && response.data) {
        setViewingContent({ caseId, content: response.data.content })
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al cargar contenido')
    }
  }

  const getStateColor = (state: Case['state']) => {
    switch (state) {
      case 'NEW': return 'bg-blue-100 text-blue-800'
      case 'ASSIGNED': return 'bg-yellow-100 text-yellow-800'
      case 'IN_PROGRESS': return 'bg-orange-100 text-orange-800'
      case 'RESOLVED': return 'bg-green-100 text-green-800'
      case 'REJECTED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (viewingContent) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <button
            onClick={() => setViewingContent(null)}
            className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mb-4"
          >
            ← Volver a la lista
          </button>

          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            📄 Contenido del Caso
          </h2>

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <p className="text-sm text-gray-600 mb-2">Case ID: {viewingContent.caseId}</p>
            <div className="bg-white border border-gray-300 rounded p-4 mt-4">
              <pre className="whitespace-pre-wrap text-sm text-gray-800">
                {viewingContent.content}
              </pre>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              📋 Lista de Denuncias
            </h2>
            <p className="text-gray-600 mt-1">
              Visualiza todas las denuncias enviadas a la plataforma
            </p>
          </div>
          <button
            onClick={loadReports}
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

        {loading && reports.length === 0 ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="text-gray-600 mt-4">Cargando denuncias...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No hay denuncias
            </h3>
            <p className="text-gray-600">
              Aún no se han enviado denuncias a la plataforma
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm text-gray-600 mb-4">
              Total de denuncias: <strong>{reports.length}</strong>
            </div>

            {reports.map((report) => (
              <div
                key={report.id}
                className="bg-gray-50 border border-gray-200 rounded-lg p-6 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h3 className="font-semibold text-gray-900">
                        Case #{report.id}
                      </h3>
                      <span className={`text-xs px-2 py-1 rounded ${getStateColor(report.state)}`}>
                        {report.state}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">CID:</span>
                        <p className="font-mono text-gray-900 mt-1 text-xs">
                          {report.cid.slice(0, 16)}...{report.cid.slice(-12)}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Creado:</span>
                        <p className="text-gray-900 mt-1">
                          {new Date(report.createdAt).toLocaleString('es-ES')}
                        </p>
                      </div>
                      {report.reviewerId && (
                        <div>
                          <span className="text-gray-600">Reviewer:</span>
                          <p className="font-mono text-gray-900 mt-1 text-xs">
                            {report.reviewerId}
                          </p>
                        </div>
                      )}
                      {report.resolution && (
                        <div>
                          <span className="text-gray-600">Resolución:</span>
                          <p className="font-medium text-gray-900 mt-1">
                            {report.resolution}
                          </p>
                        </div>
                      )}
                    </div>

                    {report.note && (
                      <div className="mt-3 bg-white border border-gray-300 rounded p-3">
                        <span className="text-sm text-gray-600">Nota:</span>
                        <p className="text-sm text-gray-900 mt-1">{report.note}</p>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleViewContent(report.id)}
                    className="ml-6 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
                  >
                    👁️ Ver Contenido
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-3">ℹ️ Estados de denuncias:</h3>
          <div className="grid grid-cols-5 gap-4 text-sm">
            <div>
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">NEW</span>
              <p className="text-gray-600 mt-1">Recién enviada</p>
            </div>
            <div>
              <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">ASSIGNED</span>
              <p className="text-gray-600 mt-1">Asignada a reviewer</p>
            </div>
            <div>
              <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs">IN_PROGRESS</span>
              <p className="text-gray-600 mt-1">En revisión</p>
            </div>
            <div>
              <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">RESOLVED</span>
              <p className="text-gray-600 mt-1">Resuelta</p>
            </div>
            <div>
              <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs">REJECTED</span>
              <p className="text-gray-600 mt-1">Rechazada</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

