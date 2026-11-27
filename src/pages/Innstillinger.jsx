import { useState } from 'react'
import Melding from '../components/Melding.jsx'
import { Initialer } from '../components/Merker.jsx'
import SideTittel from '../components/SideTittel.jsx'
import Seksjon from '../components/profil/Seksjon.jsx'
import { felt, liteChip, sekundaerKnapp } from '../components/stil.js'
import {
  BRUKERE,
  MAKS_DAGER,
  MIN_DAGER,
  RAPPORTPERIODER,
  ROLLER,
  SKAPERVISNINGER,
  STANDARD_INNSTILLINGER,
  erGyldigeDager,
} from '../data/innstillinger.js'
import { useData } from '../data/useData.js'
import { harVentetLenge, ventende } from '../utils/utsendelser.js'
import { useMelding } from '../utils/useMelding.js'

// Én innstilling: tekst til venstre, kontroll til høyre (under hverandre på mobil).
function Rad({ id, tittel, beskrivelse, children }) {
  return (
    <div className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
      <div className="min-w-0">
        <label htmlFor={id} id={`${id}-tittel`} className="block font-medium text-bark-900">
          {tittel}
        </label>
        {beskrivelse && <div className="mt-1 text-sm text-bark-700">{beskrivelse}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

// Tallfelt som lagrer med en gang verdien er gyldig. Ugyldige verdier vises med
// feilmelding, men lagres ikke, så resten av appen bruker siste gyldige verdi.
function DagerFelt({ id, verdi, onEndre }) {
  const [tekst, setTekst] = useState(String(verdi))
  const [forrigeVerdi, setForrigeVerdi] = useState(verdi)
  // Hold feltet i takt hvis verdien endres utenfra (f.eks. «Tilbakestill»).
  if (verdi !== forrigeVerdi) {
    setForrigeVerdi(verdi)
    setTekst(String(verdi))
  }

  const tall = Number(tekst)
  const gyldig = tekst.trim() !== '' && erGyldigeDager(tall)

  function endre(e) {
    const ny = e.target.value
    setTekst(ny)
    const n = Number(ny)
    if (ny.trim() !== '' && erGyldigeDager(n)) {
      setForrigeVerdi(n)
      onEndre(n)
    }
  }

  return (
    <div className="sm:text-right">
      <div className="flex items-center gap-2 sm:justify-end">
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={MIN_DAGER}
          max={MAKS_DAGER}
          step={1}
          value={tekst}
          onChange={endre}
          onBlur={() => !gyldig && setTekst(String(verdi))}
          aria-invalid={!gyldig || undefined}
          aria-describedby={!gyldig ? `${id}-feil` : undefined}
          className={`${felt} w-24 text-right tabular-nums ${
            gyldig ? '' : 'border-tomato-600 focus:border-tomato-600 focus:ring-tomato-600/30'
          }`}
        />
        <span className="text-sm text-bark-700">dager</span>
      </div>
      {!gyldig && (
        <p id={`${id}-feil`} className="mt-1 text-xs font-medium text-tomato-600">
          Skriv et helt tall fra {MIN_DAGER} til {MAKS_DAGER}.
        </p>
      )}
    </div>
  )
}

function Valg({ id, valg, verdi, onEndre }) {
  return (
    <div role="radiogroup" aria-labelledby={`${id}-tittel`} className="flex flex-wrap gap-2">
      {valg.map((v) => (
        <button
          key={v.verdi}
          type="button"
          role="radio"
          aria-checked={verdi === v.verdi}
          onClick={() => onEndre(v.verdi)}
          className={`${liteChip(verdi === v.verdi)} px-4 py-1.5 text-sm`}
        >
          {v.tekst}
        </button>
      ))}
    </div>
  )
}

function Innstillinger() {
  const { innstillinger, oppdaterInnstillinger, tilbakestillInnstillinger, skapere, utsendelser } =
    useData()
  const [melding, visMelding] = useMelding()

  const antallInaktive = skapere.filter((s) => s.status === 'Inaktiv').length
  const antallAutomatisk = skapere.filter((s) => s.automatiskInaktiv).length
  const antallLenge = ventende(utsendelser).filter((u) =>
    harVentetLenge(u.dager, innstillinger.ventetidDager),
  ).length
  const erStandard = Object.entries(STANDARD_INNSTILLINGER).every(
    ([k, v]) => innstillinger[k] === v,
  )

  function tilbakestill() {
    tilbakestillInnstillinger()
    visMelding('Innstillingene er satt tilbake til standard')
  }

  return (
    <>
      <SideTittel
        tittel="Innstillinger"
        undertittel="Tilpass Kreatørhjelpen til hvordan dere jobber. Endringer lagres automatisk og gjelder med en gang."
        handling={
          <button
            type="button"
            onClick={tilbakestill}
            disabled={erStandard}
            className={`${sekundaerKnapp} disabled:cursor-not-allowed disabled:opacity-50`}
          >
            Tilbakestill til standard
          </button>
        }
      />

      <div className="max-w-3xl space-y-6">
        <Seksjon
          tittel="Oppfølging"
          undertittel="Når skal en skaper eller en utsendelse trenge oppmerksomhet?"
        >
          <div className="divide-y divide-cream-200">
            <Rad
              id="inaktiv-etter"
              tittel="Inaktiv etter"
              beskrivelse={
                <>
                  <p>
                    Dager uten kontakt før en skaper regnes som inaktiv. Skaperen blir aktiv igjen
                    når du registrerer ny kontakt.
                  </p>
                  <p className="mt-1 font-medium text-bark-800">
                    Nå: {antallInaktive} inaktive skapere
                    {antallAutomatisk > 0 && `, ${antallAutomatisk} av dem på grunn av manglende kontakt`}
                    .
                  </p>
                </>
              }
            >
              <DagerFelt
                id="inaktiv-etter"
                verdi={innstillinger.inaktivEtterDager}
                onEndre={(n) => oppdaterInnstillinger({ inaktivEtterDager: n })}
              />
            </Rad>
            <Rad
              id="ventetid"
              tittel="Fremhev utsendelser etter"
              beskrivelse={
                <>
                  <p>Dager en utsendelse kan vente på innhold før den markeres med rødt.</p>
                  <p className="mt-1 font-medium text-bark-800">
                    Nå: {antallLenge} utsendelse{antallLenge === 1 ? '' : 'r'} fremheves.
                  </p>
                </>
              }
            >
              <DagerFelt
                id="ventetid"
                verdi={innstillinger.ventetidDager}
                onEndre={(n) => oppdaterInnstillinger({ ventetidDager: n })}
              />
            </Rad>
          </div>
        </Seksjon>

        <Seksjon tittel="Visning" undertittel="Hva du ser først når du åpner en side.">
          <div className="divide-y divide-cream-200">
            <Rad
              id="skapervisning"
              tittel="Skapersiden"
              beskrivelse="Standardvisning. Du kan fortsatt bytte på siden. På mobil vises alltid kort."
            >
              <Valg
                id="skapervisning"
                valg={SKAPERVISNINGER}
                verdi={innstillinger.skapervisning}
                onEndre={(v) => oppdaterInnstillinger({ skapervisning: v })}
              />
            </Rad>
            <Rad
              id="rapportperiode"
              tittel="Rapporten"
              beskrivelse="Perioden rapporten åpner med."
            >
              <Valg
                id="rapportperiode"
                valg={RAPPORTPERIODER}
                verdi={innstillinger.rapportperiode}
                onEndre={(v) => oppdaterInnstillinger({ rapportperiode: v })}
              />
            </Rad>
          </div>
        </Seksjon>

        <Seksjon
          tittel="Brukere og tilganger"
          undertittel="Hvem som har tilgang til Kreatørhjelpen, og hva de kan gjøre."
          handling={
            <button
              type="button"
              disabled
              title="Kommer senere"
              className={`${sekundaerKnapp} shrink-0 disabled:cursor-not-allowed disabled:opacity-50`}
            >
              + Inviter bruker
            </button>
          }
        >
          <p className="mb-5 rounded-lg border border-dashed border-malt-500/60 bg-malt-500/10 px-4 py-3 text-sm text-bark-800">
            Kun til visning i prototypen. Brukere og roller kan ikke endres ennå.
          </p>

          <ul className="divide-y divide-cream-200 border-y border-cream-200">
            {BRUKERE.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center gap-3 py-3">
                <Initialer navn={b.navn} className="size-9 text-sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{b.navn}</p>
                  <p className="truncate text-xs text-bark-700">{b.epost}</p>
                </div>
                <select
                  value={b.rolle}
                  disabled
                  aria-label={`Rolle for ${b.navn}`}
                  className={`${felt} w-auto cursor-not-allowed opacity-80`}
                >
                  {ROLLER.map((r) => (
                    <option key={r.navn}>{r.navn}</option>
                  ))}
                </select>
              </li>
            ))}
          </ul>

          <h3 className="mt-6 mb-2 text-xs font-semibold tracking-wider text-bark-700 uppercase">
            Roller
          </h3>
          <dl className="space-y-2 text-sm">
            {ROLLER.map((r) => (
              <div key={r.navn} className="flex flex-col sm:flex-row sm:gap-3">
                <dt className="font-medium sm:w-32 sm:shrink-0">{r.navn}</dt>
                <dd className="text-bark-700">{r.beskrivelse}</dd>
              </div>
            ))}
          </dl>
        </Seksjon>
      </div>

      <Melding melding={melding} />
    </>
  )
}

export default Innstillinger
