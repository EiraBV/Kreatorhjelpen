import { useEffect, useState } from 'react'

// useState som også lagres i localStorage. Faller tilbake til startverdien
// hvis lagringen er utilgjengelig eller inneholder ugyldig data. Med
// «erGyldig» kan kallet i tillegg avvise lagret data med feil form.
export function useLokalTilstand(nokkel, startverdi, erGyldig = () => true) {
  const [verdi, setVerdi] = useState(() => {
    try {
      const lagret = localStorage.getItem(nokkel)
      if (lagret !== null) {
        const tolket = JSON.parse(lagret)
        if (erGyldig(tolket)) return tolket
      }
    } catch {
      // ignorer
    }
    return typeof startverdi === 'function' ? startverdi() : startverdi
  })

  useEffect(() => {
    try {
      localStorage.setItem(nokkel, JSON.stringify(verdi))
    } catch {
      // ignorer
    }
  }, [nokkel, verdi])

  return [verdi, setVerdi]
}
