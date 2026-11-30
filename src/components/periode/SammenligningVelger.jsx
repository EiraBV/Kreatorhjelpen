import { useEffect, useRef, useState } from 'react'
import { ChevronNedIkon, SjekkIkon } from '../Ikoner.jsx'
import { formaterSpenn, iDag } from '../../utils/dato.js'

const datoInput =
  'w-full rounded-lg border border-cream-300 bg-cream-50 px-2 py-1 text-xs focus:border-malt-500 focus:ring-2 focus:ring-malt-500/30 focus:outline-none'

// Diskret lenke («Sammenlignet med forrige uke ▾») som åpner valget av
// sammenligningsgrunnlag. «alternativer» er [{ verdi, tekst, periode }].
function SammenligningVelger({ tekst, valgt, alternativer, egen, min, onVelg, onEndreEgen }) {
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

  function velg(verdi) {
    onVelg(verdi)
    if (verdi !== 'egen') setAapen(false)
  }

  const endreDato = (navn) => (e) => e.target.value && onEndreEgen({ ...egen, [navn]: e.target.value })

  return (
    <div ref={beholder} className="relative inline-block">
      <button
        type="button"
        onClick={() => setAapen((a) => !a)}
        aria-expanded={aapen}
        aria-controls="sammenligningspanel"
        className="inline-flex items-center gap-1 font-medium text-malt-600 hover:underline"
      >
        Sammenlignet med {tekst}
        <ChevronNedIkon className={`size-3 transition-transform ${aapen ? 'rotate-180' : ''}`} />
      </button>

      {aapen && (
        <div
          id="sammenligningspanel"
          className="absolute left-0 z-30 mt-2 w-[min(19rem,calc(100vw-2rem))] rounded-xl border border-cream-300 bg-cream-50 p-2 shadow-lg"
        >
          <p className="px-2 pt-1 pb-2 text-[11px] font-semibold tracking-wider text-bark-700 uppercase">
            Sammenlign med
          </p>
          <ul>
            {alternativer.map((a) => (
              <li key={a.verdi}>
                <button
                  type="button"
                  onClick={() => velg(a.verdi)}
                  aria-pressed={valgt === a.verdi}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors hover:bg-cream-100"
                >
                  <span className="flex size-4 shrink-0 items-center justify-center text-bark-900">
                    {valgt === a.verdi && <SjekkIkon className="size-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-bark-900">{a.tekst}</span>
                    {a.verdi !== 'egen' && (
                      <span className="block text-xs text-bark-700">
                        {formaterSpenn(a.periode.fra, a.periode.til)}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {valgt === 'egen' && (
            <div className="mx-2 mt-1 mb-2 grid grid-cols-2 gap-2">
              <label className="text-xs font-medium text-bark-700">
                Fra
                <input
                  type="date"
                  min={min}
                  max={iDag()}
                  value={egen.sammenFra ?? ''}
                  onChange={endreDato('sammenFra')}
                  className={`${datoInput} mt-1`}
                />
              </label>
              <label className="text-xs font-medium text-bark-700">
                Til
                <input
                  type="date"
                  min={min}
                  max={iDag()}
                  value={egen.sammenTil ?? ''}
                  onChange={endreDato('sammenTil')}
                  className={`${datoInput} mt-1`}
                />
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default SammenligningVelger
