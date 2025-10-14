import { forwardRef } from 'react'
import type { TextareaHTMLAttributes } from 'react'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  showCharCount?: boolean
  maxChars?: number
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      helperText,
      showCharCount,
      maxChars,
      className = '',
      id,
      value,
      ...props
    },
    ref
  ) => {
    const inputId = id || `textarea-${label?.toLowerCase().replace(/\s+/g, '-')}`
    const hasError = !!error
    const charCount = typeof value === 'string' ? value.length : 0

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            {label}
            {props.required && (
              <span className="text-red-600 ml-1" aria-label="requerido">
                *
              </span>
            )}
          </label>
        )}

        <textarea
          {...props}
          ref={ref}
          id={inputId}
          value={value}
          maxLength={maxChars}
          className={`
            w-full px-4 py-3
            border rounded-lg
            transition-all duration-200
            focus:ring-2 focus:ring-indigo-500 focus:border-transparent
            disabled:bg-gray-100 disabled:cursor-not-allowed
            resize-vertical
            ${hasError ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}
            ${className}
          `}
          aria-invalid={hasError}
          aria-describedby={
            error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
          }
        />

        <div className="mt-2 flex items-center justify-between">
          <div className="flex-1">
            {helperText && !error && (
              <p id={`${inputId}-helper`} className="text-sm text-gray-600">
                {helperText}
              </p>
            )}

            {error && (
              <p id={`${inputId}-error`} className="text-sm text-red-600" role="alert">
                {error}
              </p>
            )}
          </div>

          {showCharCount && maxChars && (
            <p
              className={`text-sm ml-4 ${
                charCount > maxChars * 0.9 ? 'text-amber-600' : 'text-gray-500'
              }`}
              aria-live="polite"
            >
              {charCount}/{maxChars}
            </p>
          )}
        </div>
      </div>
    )
  }
)

Textarea.displayName = 'Textarea'
