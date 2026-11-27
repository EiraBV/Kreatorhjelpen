import { useEffect, useRef, useState } from 'react'
import { LukkIkon } from '../Ikoner.jsx'
import { felt, primaerKnapp, sekundaerKnapp } from '../stil.js'
import { PLATTFORMER } from '../../data/skapere.js'

const etikett = 'text-xs font-medium text-bark-700'

// Modal for å legge til en ny skaper. Lukkes med Escape, klikk utenfor eller «Avbryt».
function NySkaperSkjema({ onLagre, onLukk }) {
  const [navn, setNavn] = useState('')
  const [plattform, setPlattform] = useState(PLATTFORMER[0])
  const [brukernavn, setBrukernavn] = useState('')
  const [kontakt, setKontakt] = useState('')
  const [notat, setNotat] = useState('')
  const [feil, setFeil] = useState('')
  const navnFelt = useRef(null)
  // Ref så effekten under bare kjører når skjemaet åpnes, ikke ved hver tastetrykk.
  const lukkRef = useRef(onLukk)
  useEffect(() => {
    lukkRef.current = onLukk
  })

  useEffect(() => {
    navnFelt.current?.focus()
    const vedTast = (e) => e.key === 'Escape' && lukkRef.current()
    document.addEventListener('keydown', vedTast)
    // Hindrer at siden bak scroller mens skjemaet er åpent.
    const forrige = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', vedTast)
      document.body.style.overflow = forrige
    }
  }, [])

  function lagre(e) {
    e.preventDefault()
    const rensetNavn = navn.trim().replace(/\s+/g, ' ')
    if (!rensetNavn) {
      setFeil('Skriv inn navnet på skaperen.')
      navnFelt.current?.focus()
      return
    }
    onLagre({
      navn: rensetNavn,
      plattform,
      brukernavn: brukernavn.trim(),
      kontakt: kontakt.trim(),
      notat: notat.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-bark-900/40 sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onLukk()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ny-skaper-tittel"
        className="max-h-[100dvh] w-full overflow-y-auto rounded-t-2xl border border-cream-300 bg-cream-50 shadow-2xl sm:max-w-lg sm:rounded-2xl"
      >
        <header className="flex items-center justify-between border-b border-cream-200 px-6 py-4">
          <h2 id="ny-skaper-tittel" className="font-serif text-xl font-semibold">
            Ny skaper
          </h2>
          <button
            type="button"
            onClick={onLukk}
            aria-label="Lukk"
            className="flex size-8 items-center justify-center rounded-full text-bark-700 transition-colors hover:bg-cream-200 hover:text-bark-900"
          >
            <LukkIkon className="size-5" />
          </button>
        </header>

        <form onSubmit={lagre} noValidate className="grid gap-4 px-6 py-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="ny-skaper-navn" className={etikett}>
              Navn <span className="text-tomato-600">*</span>
            </label>
            <input
              id="ny-skaper-navn"
              ref={navnFelt}
              value={navn}
              onChange={(e) => {
                setNavn(e.target.value)
                if (feil) setFeil('')
              }}
              aria-invalid={feil ? 'true' : undefined}
              aria-describedby={feil ? 'ny-skaper-navn-feil' : undefined}
              autoComplete="off"
              className={`${felt} mt-1 ${feil ? 'border-tomato-600 focus:border-tomato-600 focus:ring-tomato-600/30' : ''}`}
            />
            {feil && (
              <p id="ny-skaper-navn-feil" className="mt-1 text-xs font-medium text-tomato-600">
                {feil}
              </p>
            )}
          </div>

          <label className={etikett}>
            Plattform
            <select
              value={plattform}
              onChange={(e) => setPlattform(e.target.value)}
              className={`${felt} mt-1`}
            >
              {PLATTFORMER.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>

          <label className={etikett}>
            Brukernavn eller lenke
            <input
              value={brukernavn}
              onChange={(e) => setBrukernavn(e.target.value)}
              placeholder="@brukernavn"
              autoComplete="off"
              className={`${felt} mt-1`}
            />
          </label>

          <label className={`${etikett} sm:col-span-2`}>
            E-post eller telefon
            <input
              value={kontakt}
              onChange={(e) => setKontakt(e.target.value)}
              placeholder="navn@example.no eller 912 34 567"
              autoComplete="off"
              className={`${felt} mt-1`}
            />
          </label>

          <label className={`${etikett} sm:col-span-2`}>
            Notat <span className="font-normal">(valgfritt)</span>
            <textarea
              value={notat}
              onChange={(e) => setNotat(e.target.value)}
              rows={3}
              placeholder="Hvordan kom dere i kontakt, hva snakket dere om?"
              className={`${felt} mt-1 resize-y`}
            />
          </label>

          <p className="text-xs text-bark-700 sm:col-span-2">
            Skaperen får status «Ny» og dagens dato som første kontakt.
          </p>

          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={onLukk} className={sekundaerKnapp}>
              Avbryt
            </button>
            <button type="submit" className={primaerKnapp}>
              Lagre skaper
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NySkaperSkjema
