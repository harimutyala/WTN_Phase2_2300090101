import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '../utils/format'

/**
 * Loads data whenever `key` changes. A slow response for an old key is ignored,
 * so fast typing in a search box cannot show stale results.
 */
export function useFetch(loader, key = '') {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    setState((s) => ({ ...s, loading: true, error: null }))
    loader()
      .then((data) => current && setState({ data, loading: false, error: null }))
      .catch((e) => current && setState({ data: null, loading: false, error: errorMessage(e) }))
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { ...state, reload }
}
