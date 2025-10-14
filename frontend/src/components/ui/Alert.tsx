import type { ReactNode } from 'react'

export type AlertVariant = 'success' | 'warning' | 'error' | 'info'

interface AlertProps {
  variant: AlertVariant
  title?: string
  children: ReactNode
  icon?: string
  onClose?: () => void
  className?: string
}

const variantStyles: Record<AlertVariant, string> = {
  success: 'bg-green-50 border-green-200 text-green-900',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-900',
  error: 'bg-red-50 border-red-200 text-red-900',
  info: 'bg-blue-50 border-blue-200 text-blue-900'
}

const variantIcons: Record<AlertVariant, string> = {
  success: '✅',
  warning: '⚠️',
  error: '❌',
  info: 'ℹ️'
}

export function Alert({
  variant,
  title,
  children,
  icon,
  onClose,
  className = ''
}: AlertProps) {
  const displayIcon = icon ?? variantIcons[variant]

  return (
    <div
      className={`border rounded-lg p-6 ${variantStyles[variant]} ${className}`}
      role="alert"
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {title && (
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <span aria-hidden="true">{displayIcon}</span>
              <span>{title}</span>
            </h3>
          )}
          <div className={`text-sm ${title ? '' : 'flex items-center gap-2'}`}>
            {!title && <span aria-hidden="true">{displayIcon}</span>}
            <div>{children}</div>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-4 text-current opacity-50 hover:opacity-100 transition-opacity"
            aria-label="Cerrar alerta"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}
