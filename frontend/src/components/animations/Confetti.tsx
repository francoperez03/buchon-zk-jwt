import { useEffect, useRef } from 'react'
import gsap from 'gsap'

interface ConfettiProps {
  trigger: boolean
  onComplete?: () => void
}

export function Confetti({ trigger, onComplete }: ConfettiProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!trigger || !containerRef.current) return

    const container = containerRef.current
    const confettiCount = 50

    const colors = [
      '#4f46e5', // indigo
      '#8b5cf6', // purple
      '#ec4899', // pink
      '#10b981', // green
      '#f59e0b', // amber
      '#ef4444', // red
      '#06b6d4', // cyan
    ]

    const shapes = ['●', '■', '▲', '★']

    for (let i = 0; i < confettiCount; i++) {
      const confetti = document.createElement('div')
      confetti.textContent = shapes[Math.floor(Math.random() * shapes.length)]
      confetti.style.cssText = `
        position: fixed;
        left: 50%;
        top: 50%;
        color: ${colors[Math.floor(Math.random() * colors.length)]};
        font-size: ${Math.random() * 20 + 10}px;
        pointer-events: none;
        z-index: 9999;
      `

      container.appendChild(confetti)

      // Animación de explosión
      const angle = (Math.random() * Math.PI * 2)
      const velocity = Math.random() * 300 + 200
      const x = Math.cos(angle) * velocity
      const y = Math.sin(angle) * velocity

      gsap.to(confetti, {
        x,
        y: y - 200, // Añadir gravedad
        rotation: Math.random() * 720 - 360,
        opacity: 0,
        duration: Math.random() * 1.5 + 1,
        ease: 'power2.out',
        onComplete: () => {
          confetti.remove()
          if (i === confettiCount - 1 && onComplete) {
            onComplete()
          }
        }
      })
    }
  }, [trigger, onComplete])

  return (
    <div
      ref={containerRef}
      className="pointer-events-none"
      aria-hidden="true"
    />
  )
}
