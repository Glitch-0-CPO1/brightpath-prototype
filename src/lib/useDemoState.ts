import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Simulated network state for tables. Shows a short skeleton on first load.
 * Add ?demo=loading | empty | error to a URL to show that state for screenshots.
 */
export function useDemoState(delay = 550) {
  const [params] = useSearchParams()
  const forced = params.get('demo')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (forced === 'loading') return
    const t = setTimeout(() => {
      setLoading(false)
      if (forced === 'error') setError('The server did not respond. Check your connection and try again.')
    }, delay)
    return () => clearTimeout(t)
  }, [forced, delay])

  const retry = () => {
    setError(null)
    setLoading(true)
    setTimeout(() => setLoading(false), delay)
  }
  return { loading, error, empty: forced === 'empty', retry }
}
