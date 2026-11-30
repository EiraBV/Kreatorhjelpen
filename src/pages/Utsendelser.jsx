import { useState } from 'react'
import { Link } from 'react-router-dom'
import SideTittel from '../components/SideTittel.jsx'
import Seksjon from '../components/profil/Seksjon.jsx'
import { primaerKnapp } from '../components/stil.js'
import UtsendelseSkjema from '../components/utsendelser/UtsendelseSkjema.jsx'
import { MottattRad, VentendeRad } from '../components/utsendelser/UtsendelseRader.jsx'
import { MOTTATT } from '../data/utsendelser.js'
import { useData } from '../data/useData.js'
import { harVentetLenge, ventende } from '../utils/utsendelser.js'

const MAKS_MOTTATT = 5

// Åpnes fra boksen «Venter på innhold» på oversikten.
function Utsendelser() {
  const { skapere, utsendelser, leggTilUtsendelse, markerInnholdMottatt, markerVenter, innstillinger } =
    useData()
  const [visSkjema, setVisSkjema] = useState(false)

  const venter = ventende(utsendelser)
  const antallLenge = venter.filter((u) => harVentetLenge(u.dager, innstillinger.ventetidDager)).length
  const sistMottatt = utsendelser
    .filter((u) => u.status === MOTTATT)
    .sort((a, b) => b.mottattDato.localeCompare(a.mottattDato))
    .slice(0, MAKS_MOTTATT)
  const skaper = (id) => skapere.find((s) => s.id === id)
  const alfabetisk = [...skapere].sort((a, b) => a.navn.localeCompare(b.navn, 'nb'))

  return (
    <>
      <Link to="/" className="text-sm font-medium text-bark-700 hover:text-bark-900">
        ← Oversikt
      </Link>
      <div className="mt-4">
        <SideTittel
          tittel="Venter på innhold"
          undertittel={
            venter.length === 0
              ? 'Ingen utsendelser venter på innhold.'
              : `${venter.length} utsendelser venter · ${antallLenge} har ventet over ${innstillinger.ventetidDager} dager`
          }
          handling={
            !visSkjema && (
              <button type="button" onClick={() => setVisSkjema(true)} className={primaerKnapp}>
                + Registrer utsendelse
              </button>
            )
          }
        />
      </div>

      {visSkjema && (
        <UtsendelseSkjema
          skapere={alfabetisk}
          onLagre={({ skaperId, ...ny }) => {
            leggTilUtsendelse(skaperId, ny)
            setVisSkjema(false)
          }}
          onAvbryt={() => setVisSkjema(false)}
        />
      )}

      <div className="space-y-6">
        <Seksjon tittel="Venter" undertittel="Lengst ventet først" teller={venter.length}>
          {venter.length > 0 ? (
            <ul className="space-y-3">
              {venter.map((u) => (
                <VentendeRad
                  key={u.id}
                  utsendelse={u}
                  skaper={skaper(u.skaperId)}
                  onMottatt={markerInnholdMottatt}
                />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-bark-700">Alt innhold er mottatt. 🎉</p>
          )}
        </Seksjon>

        {sistMottatt.length > 0 && (
          <Seksjon tittel="Nylig mottatt" undertittel="Trykk «Angre» hvis noe ble markert ved en feil">
            <ul className="space-y-3">
              {sistMottatt.map((u) => (
                <MottattRad
                  key={u.id}
                  utsendelse={u}
                  skaper={skaper(u.skaperId)}
                  onAngre={markerVenter}
                />
              ))}
            </ul>
          </Seksjon>
        )}
      </div>
    </>
  )
}

export default Utsendelser
