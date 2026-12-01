import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import StatusMessage from './StatusMessage'

type FlashState = {
  message?: string
}

export default function FlashMessage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [message] = useState((location.state as FlashState | null)?.message)

  useEffect(() => {
    if ((location.state as FlashState | null)?.message) {
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
    }
  }, [location, navigate])

  return message ? <StatusMessage variant="success">{message}</StatusMessage> : null
}
