import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { Identity } from '@semaphore-protocol/identity'

interface IdentityContextType {
  identity: Identity | null
  commitment: string | null
  createIdentity: () => void
  clearIdentity: () => void
  hasIdentity: boolean
}

const IdentityContext = createContext<IdentityContextType | undefined>(undefined)

const STORAGE_KEY = 'buchon_identity'

export function IdentityProvider({ children }: { children: ReactNode }) {
  const [identity, setIdentity] = useState<Identity | null>(null)
  const [commitment, setCommitment] = useState<string | null>(null)

  // Cargar identity desde localStorage al montar
  useEffect(() => {
    const loadIdentity = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
          const parsed = JSON.parse(stored)
          // Reconstruir Identity desde el string almacenado
          const restoredIdentity = new Identity(parsed.privateKey)
          setIdentity(restoredIdentity)
          setCommitment(restoredIdentity.commitment.toString())
          console.log('✅ Identity cargada desde localStorage')
        }
      } catch (error) {
        console.error('Error al cargar identity:', error)
        localStorage.removeItem(STORAGE_KEY)
      }
    }

    loadIdentity()
  }, [])

  const createIdentity = () => {
    try {
      // Crear nueva identity
      const newIdentity = new Identity()
      
      // Guardar en localStorage (solo el privateKey/trapdoor)
      const toStore = {
        privateKey: newIdentity.privateKey.toString(),
        commitment: newIdentity.commitment.toString()
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore))
      
      setIdentity(newIdentity)
      setCommitment(newIdentity.commitment.toString())
      
      console.log('✅ Nueva identity creada')
      console.log('Commitment:', newIdentity.commitment.toString())
    } catch (error) {
      console.error('Error al crear identity:', error)
      alert('Error al crear identity. Ver consola.')
    }
  }

  const clearIdentity = () => {
    localStorage.removeItem(STORAGE_KEY)
    setIdentity(null)
    setCommitment(null)
    console.log('🗑️ Identity eliminada')
  }

  const hasIdentity = identity !== null

  return (
    <IdentityContext.Provider 
      value={{ 
        identity, 
        commitment, 
        createIdentity, 
        clearIdentity, 
        hasIdentity 
      }}
    >
      {children}
    </IdentityContext.Provider>
  )
}

export function useIdentity() {
  const context = useContext(IdentityContext)
  if (context === undefined) {
    throw new Error('useIdentity debe usarse dentro de IdentityProvider')
  }
  return context
}

