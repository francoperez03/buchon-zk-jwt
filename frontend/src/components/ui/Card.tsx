import type { HTMLAttributes, ReactNode } from 'react'

export type CardVariant = 'standard' | 'elevated' | 'interactive'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
  children: ReactNode
}

const variantStyles: Record<CardVariant, string> = {
  standard: 'bg-white shadow-md',
  elevated: 'bg-white shadow-lg',
  interactive: 'bg-white shadow-md hover:shadow-lg transition-shadow cursor-pointer'
}

export function Card({
  variant = 'standard',
  children,
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      className={`
        rounded-lg p-8
        ${variantStyles[variant]}
        ${className}
      `}
    >
      {children}
    </div>
  )
}

// Sub-components for better composition
interface CardHeaderProps {
  children: ReactNode
  className?: string
}

export function CardHeader({ children, className = '' }: CardHeaderProps) {
  return (
    <div className={`mb-4 ${className}`}>
      {children}
    </div>
  )
}

interface CardTitleProps {
  children: ReactNode
  className?: string
}

export function CardTitle({ children, className = '' }: CardTitleProps) {
  return (
    <h2 className={`text-2xl font-bold text-gray-800 ${className}`}>
      {children}
    </h2>
  )
}

interface CardDescriptionProps {
  children: ReactNode
  className?: string
}

export function CardDescription({ children, className = '' }: CardDescriptionProps) {
  return (
    <p className={`text-gray-600 mt-2 ${className}`}>
      {children}
    </p>
  )
}

interface CardContentProps {
  children: ReactNode
  className?: string
}

export function CardContent({ children, className = '' }: CardContentProps) {
  return (
    <div className={className}>
      {children}
    </div>
  )
}
