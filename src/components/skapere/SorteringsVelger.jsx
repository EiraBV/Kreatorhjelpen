import { useEffect, useRef, useState } from 'react'
import { ChevronNedIkon, LukkIkon } from '../Ikoner.jsx'
import { felt } from '../stil.js'
import { SORTERINGSVALG, finnValg, valgNokkel } from '../../utils/sortering.js'

// Valgene som er ledige for et kriterium: alle unntatt felt som allerede
// brukes av et annet kriterium.
function ledigeValg(kriterier, unntattIndeks) {
  const brukt = new Set(kriterier.filter((_, i) => i !== unntattIndeks).map((k) => k.felt))
  return SORTERINGSVALG.filter((v) => !brukt.has(v.felt))
}

function SorteringsVelger({ kriterier, onEndre }) {
  const [aapen, setAapen] = useState(false)
  const beholder = useRef(null)

  // Lukk ved klikk utenfor eller Escape. Bruker mousedown på dokumentet i stedet
  // for blur, fordi Safari ikke gir knapper fokus ved klikk.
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

  const endre = (indeks, nokkel) => {
    const { felt: f, retning } = finnValg(nokkel)
    onEndre(kriterier.map((k, i) => (i === indeks ? { felt: f, retning } : k)))
  }
  const fjern = (indeks) => onEndre(kriterier.filter((_, i) => i !== indeks))
  const leggTil = (nokkel) => {
    const { felt: f, retning } = finnValg(nokkel)
    onEndre([...kriterier, { felt: f, retning }])
  }

  const nyeValg = ledigeValg(kriterier, -1)
  const aktiv = kriterier.length > 0
  const knappTekst = aktiv
    ? `${finnValg(valgNokkel(kriterier[0])).tekst}${kriterier.length > 1 ? ` +${kriterier.length - 1}` : ''}`
    : 'Sorter'

  return (
    <div ref={beholder} className="relative">
      <button
        type="button"
        onClick={() => setAapen((a) => !a)}
        aria-expanded={aapen}
        aria-controls="sorteringspanel"
        className={`flex max-w-full items-center gap-2 rounded-full border bg-cream-50 px-4 py-1.5 text-sm font-medium text-bark-800 transition-colors hover:border-bark-300 ${
          aktiv ? 'border-bark-300' : 'border-cream-300'
        }`}
      >
        <span className="truncate">
          {aktiv && <span className="text-bark-700">Sortert: </span>}
          {knappTekst}
        </span>
        <ChevronNedIkon className={`size-3.5 shrink-0 transition-transform ${aapen ? 'rotate-180' : ''}`} />
      </button>

      {aapen && (
        <div
          id="sorteringspanel"
          className="absolute left-0 z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-cream-300 bg-cream-50 p-4 shadow-lg"
        >
          <p className="mb-3 text-[11px] font-semibold tracking-wider text-bark-700 uppercase">
            Sorter skapere
          </p>

          {aktiv ? (
            <ol className="space-y-2">
              {kriterier.map((k, i) => (
                <li key={k.felt} className="flex items-center gap-2">
                  <span className="w-14 shrink-0 text-xs text-bark-700">{i === 0 ? 'Først' : 'Deretter'}</span>
                  <select
                    value={valgNokkel(k)}
                    onChange={(e) => endre(i, e.target.value)}
                    aria-label={`Sorteringskriterium ${i + 1}`}
                    className={`${felt} min-w-0 flex-1`}
                  >
                    {ledigeValg(kriterier, i).map((v) => (
                      <option key={valgNokkel(v)} value={valgNokkel(v)}>
                        {v.tekst}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => fjern(i)}
                    aria-label={`Fjern sortering ${finnValg(valgNokkel(k)).tekst}`}
                    className="flex size-8 shrink-0 items-center justify-center rounded-full text-bark-700 transition-colors hover:bg-tomato-600/10 hover:text-tomato-600"
                  >
                    <LukkIkon className="size-4" />
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-bark-700">Ingen sortering valgt – vises i standard rekkefølge.</p>
          )}

          {nyeValg.length > 0 && (
            <select
              // Nullstilles etter hvert valg, så den alltid viser «Legg til …».
              value=""
              onChange={(e) => leggTil(e.target.value)}
              aria-label={aktiv ? 'Legg til nytt sorteringskriterium' : 'Velg sortering'}
              className={`${felt} mt-3 text-bark-700`}
            >
              <option value="" disabled>
                {aktiv ? '+ Legg til kriterium …' : 'Velg sortering …'}
              </option>
              {nyeValg.map((v) => (
                <option key={valgNokkel(v)} value={valgNokkel(v)}>
                  {v.tekst}
                </option>
              ))}
            </select>
          )}

          {aktiv && (
            <div className="mt-3 flex justify-end border-t border-cream-200 pt-3">
              <button
                type="button"
                onClick={() => onEndre([])}
                className="text-sm font-medium text-malt-600 hover:underline"
              >
                Nullstill sortering
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default SorteringsVelger
