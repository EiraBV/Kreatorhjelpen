import { useState } from 'react'
import Seksjon from './Seksjon.jsx'
import { sekundaerKnapp } from '../stil.js'
import UtsendelseSkjema from '../utsendelser/UtsendelseSkjema.jsx'
import { MottattRad, VentendeRad } from '../utsendelser/UtsendelseRader.jsx'
import { MOTTATT } from '../../data/utsendelser.js'
import { ventende } from '../../utils/utsendelser.js'

const MAKS_VIST = 5

function Underoverskrift({ children }) {
  return (
    <h3 className="mb-2 text-xs font-semibold tracking-wider text-bark-700 uppercase">{children}</h3>
  )
}

function UtsendelserSeksjon({ utsendelser, onLeggTil, onMottatt, onAngre }) {
  const [visSkjema, setVisSkjema] = useState(false)
  const [visAlle, setVisAlle] = useState(false)

  const venter = ventende(utsendelser)
  const mottatt = utsendelser
    .filter((u) => u.status === MOTTATT)
    .sort((a, b) => b.mottattDato.localeCompare(a.mottattDato))

  return (
    <Seksjon
      tittel="Utsendelser"
      undertittel="Produkter sendt i håp om innhold tilbake"
      handling={
        !visSkjema && (
          <button
            type="button"
            onClick={() => setVisSkjema(true)}
            className={`${sekundaerKnapp} shrink-0`}
          >
            + Registrer utsendelse
          </button>
        )
      }
    >
      {visSkjema && (
        <UtsendelseSkjema
          onLagre={(ny) => {
            onLeggTil(ny)
            setVisSkjema(false)
          }}
          onAvbryt={() => setVisSkjema(false)}
        />
      )}

      {utsendelser.length === 0 && !visSkjema && (
        <p className="text-sm text-bark-700">Ingen utsendelser registrert.</p>
      )}

      {venter.length > 0 && (
        <>
          <Underoverskrift>Venter på innhold</Underoverskrift>
          <ul className="space-y-3">
            {venter.map((u) => (
              <VentendeRad key={u.id} utsendelse={u} onMottatt={onMottatt} />
            ))}
          </ul>
        </>
      )}

      {mottatt.length > 0 && (
        <div className={venter.length > 0 ? 'mt-6' : ''}>
          <Underoverskrift>Innhold mottatt</Underoverskrift>
          <ul className="space-y-3">
            {(visAlle ? mottatt : mottatt.slice(0, MAKS_VIST)).map((u) => (
              <MottattRad key={u.id} utsendelse={u} onAngre={onAngre} />
            ))}
          </ul>
          {mottatt.length > MAKS_VIST && (
            <button
              type="button"
              onClick={() => setVisAlle((v) => !v)}
              className="mt-3 text-sm font-medium text-malt-600 hover:underline"
            >
              {visAlle ? 'Vis færre' : `Vis alle (${mottatt.length})`}
            </button>
          )}
        </div>
      )}
    </Seksjon>
  )
}

export default UtsendelserSeksjon
