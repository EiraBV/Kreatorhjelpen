import { useState } from 'react'
import { felt, primaerKnapp, sekundaerKnapp, smaaKort } from '../stil.js'
import { iDag } from '../../utils/dato.js'

// Skjema for ny utsendelse. Med «skapere» vises et valg av skaper;
// uten (på profilsiden) gjelder utsendelsen skaperen som vises.
function UtsendelseSkjema({ skapere, onLagre, onAvbryt }) {
  const [skaperId, setSkaperId] = useState(skapere?.[0]?.id ?? null)
  const [produkt, setProdukt] = useState('')
  const [sendtDato, setSendtDato] = useState(iDag)

  function lagre(e) {
    e.preventDefault()
    onLagre({ skaperId: Number(skaperId), produkt: produkt.trim(), sendtDato })
  }

  return (
    <form onSubmit={lagre} className={`${smaaKort} mb-4 grid gap-3 sm:grid-cols-2`}>
      {skapere && (
        <label className="text-xs font-medium text-bark-700 sm:col-span-2">
          Skaper
          <select
            value={skaperId ?? ''}
            onChange={(e) => setSkaperId(e.target.value)}
            className={`${felt} mt-1`}
          >
            {skapere.map((s) => (
              <option key={s.id} value={s.id}>
                {s.navn}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="text-xs font-medium text-bark-700">
        Produkt
        <input
          required
          value={produkt}
          onChange={(e) => setProdukt(e.target.value)}
          className={`${felt} mt-1`}
        />
      </label>
      <label className="text-xs font-medium text-bark-700">
        Dato sendt
        <input
          required
          type="date"
          max={iDag()}
          value={sendtDato}
          onChange={(e) => setSendtDato(e.target.value)}
          className={`${felt} mt-1`}
        />
      </label>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <button type="button" onClick={onAvbryt} className={sekundaerKnapp}>
          Avbryt
        </button>
        <button type="submit" className={primaerKnapp}>
          Registrer utsendelse
        </button>
      </div>
    </form>
  )
}

export default UtsendelseSkjema
