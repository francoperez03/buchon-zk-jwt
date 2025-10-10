import { useEffect, useRef, RefObject } from 'react'
import gsap from 'gsap'

// Hook para animaciones de entrada
export const useGSAPEntrance = (
  delay: number = 0,
  options?: gsap.TweenVars
) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return

    const ctx = gsap.context(() => {
      gsap.from(ref.current, {
        opacity: 0,
        y: 50,
        duration: 0.8,
        delay,
        ease: 'power3.out',
        ...options
      })
    }, ref)

    return () => ctx.revert()
  }, [delay, options])

  return ref
}

// Hook para animaciones de stagger (uno tras otro)
export const useGSAPStagger = (
  selector: string,
  options?: gsap.TweenVars
) => {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const ctx = gsap.context(() => {
      gsap.from(selector, {
        opacity: 0,
        y: 30,
        stagger: 0.1,
        duration: 0.6,
        ease: 'back.out(1.7)',
        ...options
      })
    }, containerRef)

    return () => ctx.revert()
  }, [selector, options])

  return containerRef
}

// Hook para animación de pulse
export const useGSAPPulse = (options?: gsap.TweenVars) => {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!ref.current) return

    const ctx = gsap.context(() => {
      gsap.to(ref.current, {
        scale: 1.05,
        duration: 1,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut',
        ...options
      })
    }, ref)

    return () => ctx.revert()
  }, [options])

  return ref
}

// Hook para animación de hover
export const useGSAPHover = (
  hoverOptions: gsap.TweenVars = { scale: 1.05, duration: 0.3 },
  exitOptions: gsap.TweenVars = { scale: 1, duration: 0.3 }
) => {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!ref.current) return

    const element = ref.current

    const onMouseEnter = () => {
      gsap.to(element, hoverOptions)
    }

    const onMouseLeave = () => {
      gsap.to(element, exitOptions)
    }

    element.addEventListener('mouseenter', onMouseEnter)
    element.addEventListener('mouseleave', onMouseLeave)

    return () => {
      element.removeEventListener('mouseenter', onMouseEnter)
      element.removeEventListener('mouseleave', onMouseLeave)
    }
  }, [hoverOptions, exitOptions])

  return ref
}

// Función helper para animación de success
export const animateSuccess = (element: HTMLElement) => {
  const tl = gsap.timeline()

  tl.from(element, {
    opacity: 0,
    scale: 0.3,
    duration: 0.4,
    ease: 'back.out(2)'
  })
  .to(element, {
    y: -10,
    duration: 0.3,
    ease: 'power2.out'
  })
  .to(element, {
    y: 0,
    duration: 0.3,
    ease: 'bounce.out'
  })
}

// Función helper para animación de error
export const animateError = (element: HTMLElement) => {
  gsap.to(element, {
    x: -10,
    duration: 0.1,
    repeat: 5,
    yoyo: true,
    ease: 'power1.inOut',
    onComplete: () => {
      gsap.set(element, { x: 0 })
    }
  })
}

// Función helper para spin
export const animateSpin = (element: HTMLElement) => {
  gsap.to(element, {
    rotation: 360,
    duration: 0.6,
    ease: 'power2.inOut'
  })
}

// Función helper para stagger de lista
export const animateListStagger = (
  container: HTMLElement,
  itemSelector: string
) => {
  gsap.from(container.querySelectorAll(itemSelector), {
    opacity: 0,
    y: 50,
    stagger: 0.1,
    duration: 0.6,
    ease: 'power3.out'
  })
}

// Función helper para celebration effect
export const animateCelebration = (element: HTMLElement) => {
  const tl = gsap.timeline()

  tl.to(element, {
    scale: 1.2,
    duration: 0.3,
    ease: 'back.out(3)'
  })
  .to(element, {
    scale: 1,
    duration: 0.4,
    ease: 'elastic.out(1, 0.5)'
  })

  // Crear partículas
  for (let i = 0; i < 12; i++) {
    const particle = document.createElement('div')
    particle.style.cssText = `
      position: absolute;
      width: 8px;
      height: 8px;
      background: ${['#4f46e5', '#10b981', '#f59e0b', '#ef4444'][i % 4]};
      border-radius: 50%;
      pointer-events: none;
      left: 50%;
      top: 50%;
    `
    element.appendChild(particle)

    const angle = (i / 12) * Math.PI * 2
    const distance = 100

    gsap.to(particle, {
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      opacity: 0,
      duration: 1,
      ease: 'power2.out',
      onComplete: () => particle.remove()
    })
  }
}
