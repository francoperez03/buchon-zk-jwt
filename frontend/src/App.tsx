import { useState } from 'react'
import { IdentityManager } from './components/IdentityManager'
import { EnrollmentForm } from './components/EnrollmentForm'
import { AdminPanel } from './components/AdminPanel'
import { ReportForm } from './components/ReportForm'
import { ReportsList } from './components/ReportsList'
import type { ViewType } from './types'

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('home')

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-indigo-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">🕵️ Buchon - Anonymous Whistleblower Platform</h1>
          <p className="text-indigo-200 mt-2">Plataforma de denuncias anónimas con Zero-Knowledge Proofs</p>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4">
          <div className="flex space-x-4 py-3">
            <button
              onClick={() => setCurrentView('home')}
              className={`px-4 py-2 rounded-lg transition ${
                currentView === 'home' 
                  ? 'bg-indigo-100 text-indigo-700 font-medium' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              🏠 Home
            </button>
            <button
              onClick={() => setCurrentView('identity')}
              className={`px-4 py-2 rounded-lg transition ${
                currentView === 'identity' 
                  ? 'bg-indigo-100 text-indigo-700 font-medium' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              🔐 Identity
            </button>
            <button
              onClick={() => setCurrentView('enroll')}
              className={`px-4 py-2 rounded-lg transition ${
                currentView === 'enroll' 
                  ? 'bg-indigo-100 text-indigo-700 font-medium' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              📝 Enroll
            </button>
            <button
              onClick={() => setCurrentView('admin')}
              className={`px-4 py-2 rounded-lg transition ${
                currentView === 'admin' 
                  ? 'bg-indigo-100 text-indigo-700 font-medium' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              👨‍💼 Admin
            </button>
            <button
              onClick={() => setCurrentView('report')}
              className={`px-4 py-2 rounded-lg transition ${
                currentView === 'report' 
                  ? 'bg-indigo-100 text-indigo-700 font-medium' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              📢 Create Report
            </button>
            <button
              onClick={() => setCurrentView('list')}
              className={`px-4 py-2 rounded-lg transition ${
                currentView === 'list' 
                  ? 'bg-indigo-100 text-indigo-700 font-medium' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              📋 View Reports
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {currentView === 'home' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Bienvenido a Buchon PoC
              </h2>
              <p className="text-gray-600 mb-6">
                Esta es una prueba de concepto de una plataforma de denuncias anónimas 
                que utiliza el protocolo Semaphore para garantizar privacidad y verificación 
                criptográfica.
              </p>
              
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-indigo-900 mb-2">🔐 Características:</h3>
                <ul className="list-disc list-inside text-indigo-800 space-y-1">
                  <li>Identidad anónima con Semaphore</li>
                  <li>Pruebas de membresía sin revelar identidad</li>
                  <li>Anti-replay con nullifiers</li>
                  <li>Gestión de roles (Worker, Reviewer, Admin)</li>
                </ul>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-semibold text-yellow-900 mb-2">⚡ Flujo del PoC:</h3>
                <ol className="list-decimal list-inside text-yellow-800 space-y-1">
                  <li>Crear identidad Semaphore (Identity tab)</li>
                  <li>Solicitar enrollment (Enroll tab)</li>
                  <li>Aprobar usuario como admin (Admin tab)</li>
                  <li>Crear denuncia con proof ZK (Create Report tab)</li>
                  <li>Ver denuncias (View Reports tab)</li>
                </ol>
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
      <footer className="bg-gray-800 text-white mt-16">
        <div className="container mx-auto px-4 py-6 text-center">
          <p className="text-gray-400">
            Buchon PoC - Zero-Knowledge Whistleblower Platform
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
