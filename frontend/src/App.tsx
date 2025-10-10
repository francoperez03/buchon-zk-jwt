import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { IdentityManager } from './components/IdentityManager'
import { EnrollmentForm } from './components/EnrollmentForm'
import { AdminPanel } from './components/AdminPanel'
import { ReportForm } from './components/ReportForm'
import { ReportsList } from './components/ReportsList'
import { ParticlesBackground } from './components/animations/ParticlesBackground'
import type { ViewType } from './types'

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('home')
  const headerRef = useRef<HTMLElement>(null)
  const mainRef = useRef<HTMLElement>(null)

  const navItems: Array<{ id: ViewType; icon: string; label: string; color: string }> = [
    { id: 'home', icon: '🏠', label: 'Inicio', color: 'from-gray-500 to-gray-600' },
    { id: 'identity', icon: '🔐', label: 'Identidad', color: 'from-purple-500 to-purple-600' },
    { id: 'enroll', icon: '📝', label: 'Enrollment', color: 'from-blue-500 to-blue-600' },
    { id: 'admin', icon: '👨‍💼', label: 'Admin', color: 'from-indigo-500 to-indigo-600' },
    { id: 'report', icon: '📢', label: 'Crear Reporte', color: 'from-green-500 to-green-600' },
    { id: 'list', icon: '📋', label: 'Ver Reportes', color: 'from-amber-500 to-amber-600' },
  ]

  // Animación inicial del header
  useEffect(() => {
    if (!headerRef.current) return

    const ctx = gsap.context(() => {
      gsap.from(headerRef.current, {
        y: -100,
        opacity: 0,
        duration: 1,
        ease: 'bounce.out'
      })

      // Animación de título
      gsap.from(headerRef.current!.querySelector('h1'), {
        scale: 0.5,
        opacity: 0,
        duration: 0.8,
        delay: 0.3,
        ease: 'back.out(2)'
      })
    }, headerRef)

    return () => ctx.revert()
  }, [])

  // Animación de transición de vista
  useEffect(() => {
    if (!mainRef.current) return

    const ctx = gsap.context(() => {
      gsap.fromTo(mainRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }
      )
    }, mainRef)

    return () => ctx.revert()
  }, [currentView])

  const handleNavClick = (view: ViewType, event: React.MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget

    // Animación de click
    gsap.to(button, {
      scale: 0.95,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      ease: 'power2.inOut'
    })

    setCurrentView(view)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 relative">
      {/* Particles Background */}
      <ParticlesBackground />

      {/* Header */}
      <header
        ref={headerRef}
        className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-xl relative z-10"
      >
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <span aria-hidden="true">🕵️</span>
            <span>Buchon</span>
          </h1>
          <p className="text-indigo-100 mt-2 text-lg">
            Plataforma de denuncias anónimas con Zero-Knowledge Proofs
          </p>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm shadow-md border-b-2 border-indigo-200 sticky top-0 z-50 relative">
        <div className="container mx-auto px-4">
          <div className="flex overflow-x-auto space-x-2 py-4 scrollbar-hide">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={(e) => handleNavClick(item.id, e)}
                className={`
                  nav-button
                  flex items-center gap-2 px-5 py-3 rounded-lg font-medium transition-all duration-200 whitespace-nowrap
                  ${
                    currentView === item.id
                      ? `bg-gradient-to-r ${item.color} text-white shadow-lg scale-105`
                      : 'text-gray-600 hover:bg-gray-100'
                  }
                `}
                aria-label={item.label}
                aria-current={currentView === item.id ? 'page' : undefined}
                onMouseEnter={(e) => {
                  if (currentView !== item.id) {
                    gsap.to(e.currentTarget, {
                      scale: 1.05,
                      y: -2,
                      duration: 0.3,
                      ease: 'power2.out'
                    })
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentView !== item.id) {
                    gsap.to(e.currentTarget, {
                      scale: 1,
                      y: 0,
                      duration: 0.3,
                      ease: 'power2.out'
                    })
                  }
                }}
              >
                <span className="text-xl" aria-hidden="true">{item.icon}</span>
                <span className="font-semibold">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main ref={mainRef} className="container mx-auto px-4 py-8 relative z-10">
        {currentView === 'home' && (
          <div className="max-w-4xl mx-auto">
            <div className="home-content bg-gradient-to-br from-white via-indigo-50 to-purple-50 rounded-xl shadow-xl p-8 border-2 border-indigo-200">
              <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 mb-6">
                Bienvenido a Buchon
              </h2>
              <p className="text-gray-700 mb-8 text-lg leading-relaxed">
                Esta es una prueba de concepto de una plataforma de denuncias anónimas
                que utiliza el protocolo <strong className="text-indigo-600">Semaphore</strong> para garantizar privacidad y verificación
                criptográfica.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 feature-cards">
                {/* Características */}
                <div className="feature-card bg-gradient-to-br from-indigo-50 to-indigo-100 border-2 border-indigo-300 rounded-xl p-6">
                  <h3 className="font-bold text-indigo-900 mb-4 flex items-center gap-2 text-lg">
                    <span aria-hidden="true">🔐</span>
                    <span>Características</span>
                  </h3>
                  <ul className="space-y-3 text-indigo-800">
                    <li className="flex items-start gap-2">
                      <span className="text-indigo-500 font-bold">•</span>
                      <span><strong>Identidad anónima</strong> con Semaphore v4</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-indigo-500 font-bold">•</span>
                      <span><strong>Pruebas ZK</strong> de membresía sin revelar identidad</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-indigo-500 font-bold">•</span>
                      <span><strong>Anti-replay</strong> con nullifiers únicos</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-indigo-500 font-bold">•</span>
                      <span><strong>Gestión de roles</strong> (Worker, Reviewer, Admin)</span>
                    </li>
                  </ul>
                </div>

                {/* Flujo */}
                <div className="feature-card bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-300 rounded-xl p-6">
                  <h3 className="font-bold text-purple-900 mb-4 flex items-center gap-2 text-lg">
                    <span aria-hidden="true">⚡</span>
                    <span>Flujo de Uso</span>
                  </h3>
                  <ol className="space-y-3 text-purple-800">
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600 font-bold">1.</span>
                      <span>Crear <strong>identidad Semaphore</strong></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600 font-bold">2.</span>
                      <span>Solicitar <strong>enrollment</strong></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600 font-bold">3.</span>
                      <span>Aprobar usuario como <strong>admin</strong></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600 font-bold">4.</span>
                      <span>Crear denuncia con <strong>proof ZK</strong></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600 font-bold">5.</span>
                      <span>Ver todas las <strong>denuncias</strong></span>
                    </li>
                  </ol>
                </div>
              </div>

              {/* Tecnologías */}
              <div className="tech-section bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-6">
                <h3 className="font-bold text-green-900 mb-4 flex items-center gap-2 text-lg">
                  <span aria-hidden="true">⚙️</span>
                  <span>Tecnologías Utilizadas</span>
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 tech-items">
                  <div className="tech-item bg-white rounded-lg p-3 text-center border border-green-200">
                    <div className="text-2xl mb-1">🔐</div>
                    <div className="text-sm font-semibold text-green-900">Semaphore v4</div>
                  </div>
                  <div className="tech-item bg-white rounded-lg p-3 text-center border border-green-200">
                    <div className="text-2xl mb-1">⚛️</div>
                    <div className="text-sm font-semibold text-green-900">React + Vite</div>
                  </div>
                  <div className="tech-item bg-white rounded-lg p-3 text-center border border-green-200">
                    <div className="text-2xl mb-1">🟢</div>
                    <div className="text-sm font-semibold text-green-900">Node.js</div>
                  </div>
                  <div className="tech-item bg-white rounded-lg p-3 text-center border border-green-200">
                    <div className="text-2xl mb-1">🎨</div>
                    <div className="text-sm font-semibold text-green-900">Tailwind CSS</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentView === 'identity' && <IdentityManager />}

        {currentView === 'enroll' && <EnrollmentForm />}

        {currentView === 'admin' && <AdminPanel />}

        {currentView === 'report' && <ReportForm />}

        {currentView === 'list' && <ReportsList />}
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-gray-800 via-gray-900 to-black text-white mt-16 relative z-10">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-gray-300 font-medium mb-2">
              Buchon - Zero-Knowledge Whistleblower Platform
            </p>
            <p className="text-gray-500 text-sm">
              Construido con Semaphore, React, GSAP y dedicación al anonimato
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
