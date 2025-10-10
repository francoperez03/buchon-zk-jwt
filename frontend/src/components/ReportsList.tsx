import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { listReports, getCaseContent } from '../api/buchonApi'
import { Card, CardTitle, CardDescription, Alert, Button, Badge, Tooltip } from './ui'
import type { Case } from '../types'

export function ReportsList() {
  const [loading, setLoading] = useState(false)
  const [reports, setReports] = useState<Case[]>([])
  const [error, setError] = useState<string | null>(null)
  const [viewingContent, setViewingContent] = useState<{ caseId: string; content: string } | null>(null)
  const reportsRef = useRef<HTMLDivElement>(null)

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

  // Animación de stagger para las cards de reportes
  useEffect(() => {
    if (reports.length > 0 && reportsRef.current) {
      const cards = reportsRef.current.querySelectorAll('.report-card')
      gsap.from(cards, {
        opacity: 0,
        y: 50,
        stagger: 0.08,
        duration: 0.6,
        ease: 'power3.out'
      })
    }
  }, [reports])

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

  const getStateBadge = (state: Case['state']) => {
    switch (state) {
      case 'NEW':
        return <Badge variant="info" icon="🆕">Nueva</Badge>
      case 'ASSIGNED':
        return <Badge variant="warning" icon="👤">Asignada</Badge>
      case 'IN_PROGRESS':
        return <Badge variant="warning" icon="🔄">En Progreso</Badge>
      case 'RESOLVED':
        return <Badge variant="success" icon="✓">Resuelta</Badge>
      case 'REJECTED':
        return <Badge variant="error" icon="✕">Rechazada</Badge>
      default:
        return <Badge variant="neutral">{state}</Badge>
    }
  }

  const getStateGradient = (state: Case['state']) => {
    switch (state) {
      case 'NEW':
        return 'from-blue-50 to-cyan-50 border-blue-200'
      case 'ASSIGNED':
        return 'from-yellow-50 to-amber-50 border-yellow-200'
      case 'IN_PROGRESS':
        return 'from-orange-50 to-amber-50 border-orange-200'
      case 'RESOLVED':
        return 'from-green-50 to-emerald-50 border-green-200'
      case 'REJECTED':
        return 'from-red-50 to-rose-50 border-red-200'
      default:
        return 'from-gray-50 to-gray-100 border-gray-200'
    }
  }

  if (viewingContent) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <Button
            onClick={() => setViewingContent(null)}
            variant="ghost"
            size="sm"
            className="mb-4"
            aria-label="Volver a la lista"
          >
            ← Volver a la lista
          </Button>

          <CardTitle>
            <span aria-hidden="true">📄</span> Contenido del Caso
          </CardTitle>

          <div className="mt-6 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <p className="text-sm font-medium text-indigo-900">Case ID:</p>
              <code className="text-sm font-mono text-indigo-700 bg-white px-2 py-1 rounded">
                {viewingContent.caseId}
              </code>
            </div>
            <div className="bg-white border-2 border-indigo-300 rounded-lg p-4 mt-4">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                {viewingContent.content}
              </pre>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      <Card>
        <div className="flex justify-between items-start mb-6">
          <div>
            <CardTitle>
              <span aria-hidden="true">📋</span> Lista de Denuncias
            </CardTitle>
            <CardDescription>
              Visualiza todas las denuncias enviadas a la plataforma de forma anónima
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
              loadReports()
            }}
            disabled={loading}
            isLoading={loading}
            variant="secondary"
            size="sm"
            icon={!loading ? '🔄' : undefined}
            aria-label="Refrescar lista de denuncias"
          >
            Refrescar
          </Button>
        </div>

        {error && (
          <Alert variant="error" title="Error" onClose={() => setError(null)} className="mb-6">
            {error}
          </Alert>
        )}

        {loading && reports.length === 0 ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto" role="status" aria-label="Cargando"></div>
            <p className="text-gray-600 mt-4">Cargando denuncias...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-12 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200">
            <div className="text-6xl mb-4" aria-hidden="true">📭</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No hay denuncias
            </h3>
            <p className="text-gray-600">
              Aún no se han enviado denuncias a la plataforma
            </p>
          </div>
        ) : (
          <div ref={reportsRef} className="space-y-4">
            <div className="flex items-center justify-between bg-gradient-to-r from-indigo-100 to-purple-100 border border-indigo-200 rounded-lg px-4 py-3 mb-4">
              <span className="text-sm font-medium text-indigo-900">
                Total de denuncias:
              </span>
              <Badge variant="info" className="text-base px-4 py-2">
                {reports.length}
              </Badge>
            </div>

            {reports.map((report) => (
              <div
                key={report.id}
                className={`report-card bg-gradient-to-r ${getStateGradient(report.state)} border-2 rounded-lg p-6 hover:shadow-lg transition-all duration-200`}
                onMouseEnter={(e) => {
                  gsap.to(e.currentTarget, {
                    y: -5,
                    duration: 0.3,
                    ease: 'power2.out'
                  })
                }}
                onMouseLeave={(e) => {
                  gsap.to(e.currentTarget, {
                    y: 0,
                    duration: 0.3,
                    ease: 'power2.out'
                  })
                }}
              >
                <div className="flex justify-between items-start gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <h3 className="font-bold text-lg text-gray-900">
                        Case #{report.id.slice(0, 8)}
                      </h3>
                      {getStateBadge(report.state)}
                    </div>

                    <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="bg-white bg-opacity-70 rounded-lg p-3 border border-gray-200">
                        <dt className="text-gray-600 mb-1 flex items-center gap-1">
                          <span>CID (Contenido):</span>
                          <Tooltip content="Content Identifier: identificador único del contenido almacenado">
                            <span className="inline-flex items-center justify-center w-4 h-4 text-xs text-gray-600 border border-gray-400 rounded-full cursor-help" tabIndex={0}>
                              ?
                            </span>
                          </Tooltip>
                        </dt>
                        <dd className="font-mono text-xs text-gray-900">
                          {report.cid.slice(0, 16)}...{report.cid.slice(-12)}
                        </dd>
                      </div>

                      <div className="bg-white bg-opacity-70 rounded-lg p-3 border border-gray-200">
                        <dt className="text-gray-600 mb-1">Fecha de creación:</dt>
                        <dd className="text-gray-900 font-medium">
                          {new Date(report.createdAt).toLocaleString('es-ES', {
                            dateStyle: 'medium',
                            timeStyle: 'short'
                          })}
                        </dd>
                      </div>

                      {report.reviewerId && (
                        <div className="bg-white bg-opacity-70 rounded-lg p-3 border border-gray-200">
                          <dt className="text-gray-600 mb-1">Reviewer Asignado:</dt>
                          <dd className="font-mono text-xs text-gray-900">
                            {report.reviewerId}
                          </dd>
                        </div>
                      )}

                      {report.resolution && (
                        <div className="bg-white bg-opacity-70 rounded-lg p-3 border border-gray-200">
                          <dt className="text-gray-600 mb-1">Tipo de Resolución:</dt>
                          <dd>
                            <Badge variant="success" icon="📝">
                              {report.resolution}
                            </Badge>
                          </dd>
                        </div>
                      )}
                    </dl>

                    {report.note && (
                      <div className="mt-3 bg-white bg-opacity-90 border-2 border-amber-200 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-semibold text-amber-900">📝 Nota del Reviewer:</span>
                        </div>
                        <p className="text-sm text-gray-800">{report.note}</p>
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={() => handleViewContent(report.id)}
                    variant="primary"
                    size="sm"
                    icon="👁️"
                    className="min-w-[140px]"
                    aria-label={`Ver contenido del caso ${report.id}`}
                  >
                    Ver Contenido
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 pt-6 border-t-2 border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span aria-hidden="true">ℹ️</span>
            <span>Estados de denuncias:</span>
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-lg p-3 text-center">
              <Badge variant="info" icon="🆕" className="mb-2">Nueva</Badge>
              <p className="text-xs text-blue-800">Recién enviada</p>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-200 rounded-lg p-3 text-center">
              <Badge variant="warning" icon="👤" className="mb-2">Asignada</Badge>
              <p className="text-xs text-yellow-800">A un reviewer</p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-200 rounded-lg p-3 text-center">
              <Badge variant="warning" icon="🔄" className="mb-2">En Progreso</Badge>
              <p className="text-xs text-orange-800">En revisión</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-lg p-3 text-center">
              <Badge variant="success" icon="✓" className="mb-2">Resuelta</Badge>
              <p className="text-xs text-green-800">Finalizada</p>
            </div>
            <div className="bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-200 rounded-lg p-3 text-center">
              <Badge variant="error" icon="✕" className="mb-2">Rechazada</Badge>
              <p className="text-xs text-red-800">No procede</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
