import type { ReactNode } from 'react'

type StatusMessageProps = {
  variant?: 'info' | 'error' | 'success'
  children: ReactNode
}

export default function StatusMessage({ variant = 'info', children }: StatusMessageProps) {
  return (
    <div className="status-message" data-variant={variant} role={variant === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}
