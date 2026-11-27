import { useEffect, useRef, useState } from 'react'

// En kort melding som forsvinner av seg selv. Vises med <Melding>.
export function useMelding(varighetMs = 3500) {
  const [melding, setMelding] = useState(null)
  const tidtaker = useRef(null)

  useEffect(() => () => clearTimeout(tidtaker.current), [])

  function vis(tekst) {
    clearTimeout(tidtaker.current)
    setMelding({ tekst, id: Date.now() })
    tidtaker.current = setTimeout(() => setMelding(null), varighetMs)
  }

  return [melding, vis]
}
