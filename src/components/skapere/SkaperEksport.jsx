import { useEffect, useRef, useState } from 'react'
import { LastNedIkon } from '../Ikoner.jsx'
import { eksportKnapp, liteChip, primaerKnapp } from '../stil.js'

const PERIODER = [
  { type: 'uke', tekst: 'Denne uken' },
  { type: 'maaned', tekst: 'Denne måneden' },
  { type: 'aar', tekst: 'Dette året' },
]

// «Eksporter» med et lite valg av periode for antall publiseringer.
// Skapersiden har ellers ingen periode.
function SkaperEksport({ antall, periodetype, onEndrePeriode, onEksporter }) {
  const [aapen, setAapen] = useState(false)
  const beholder = useRef(null)

  // Lukk ved klikk utenfor eller Escape (mousedown fordi Safari ikke gir knapper fokus).
  useEffect(() => {
    if (!aapen) return
    const vedKlikk = (e) => !beholder.current?.contains(e.target) && setAapen(false)
    const vedTast = (e) => e.key === 'Escape' && setAapen(false)
    document.addEventListener('mousedown', vedKlikk)
    document.addEventListener('keydown', vedTast)
    return () => {
      document.removeEventListener('mousedown', vedKlikk)
      document.removeEventListener('keydown', vedTast)
    }
  }, [aapen])

  return (
    <div ref={beholder} className="relative">
      <button
        type="button"
        onClick={() => setAapen((a) => !a)}
        aria-expanded={aapen}
        aria-controls="skapereksport"
        className={eksportKnapp}
      >
        <LastNedIkon className="size-4" />
        Eksporter
      </button>

      {aapen && (
        <div
          id="skapereksport"
          className="absolute right-0 z-30 mt-2 w-[min(19rem,calc(100vw-2rem))] rounded-xl border border-cream-300 bg-cream-50 p-4 shadow-lg"
        >
          <p className="text-sm text-bark-800">
            Eksporterer {antall} {antall === 1 ? 'skaper' : 'skapere'} slik listen vises nå, med
            filter og sortering.
          </p>
          <p className="mt-3 mb-2 text-xs font-medium text-bark-700">Publiseringer i perioden</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Periode for publiseringer">
            {PERIODER.map((p) => (
              <button
                key={p.type}
                type="button"
                onClick={() => onEndrePeriode(p.type)}
                aria-pressed={periodetype === p.type}
                className={liteChip(periodetype === p.type)}
              >
                {p.tekst}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={antall === 0}
            onClick={() => {
              onEksporter()
              setAapen(false)
            }}
            className={`${primaerKnapp} mt-4 w-full`}
          >
            Last ned CSV
          </button>
        </div>
      )}
    </div>
  )
}

export default SkaperEksport
