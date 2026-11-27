import { Link } from 'react-router-dom'
import { BrukerPlussIkon, PakkeIkon, PauseIkon, SjekkIkon } from '../components/Ikoner.jsx'
import OppfolgingListe from '../components/oversikt/OppfolgingListe.jsx'
import OversiktSok from '../components/oversikt/OversiktSok.jsx'
import EndringMerke from '../components/periode/EndringMerke.jsx'
import { EgenPeriode, PeriodeKnapper } from '../components/periode/PeriodeVelger.jsx'
import Seksjon from '../components/profil/Seksjon.jsx'
import { useData } from '../data/useData.js'
import { antallDagerSiden, formaterDato, formaterLangDato, formaterSpenn, iDag } from '../utils/dato.js'
import { STANDARD_PERIODEVALG, beregnPerioder, rensPeriodevalg } from '../utils/periode.js'
import { NOKKELTALL, tellIPeriode } from '../utils/statistikk.js'
import { useLokalTilstand } from '../utils/useLokalTilstand.js'
import { harVentetLenge, ventende } from '../utils/utsendelser.js'

const MAKS_RADER = 5

const kortStil =
  'flex items-start justify-between gap-3 rounded-xl border bg-cream-50 p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-malt-500 focus-visible:outline-none'

function Etikett({ children }) {
  return (
    <h2 className="mb-3 text-xs font-semibold tracking-[0.15em] text-malt-600 uppercase">
      {children}
    </h2>
  )
}

const statusKort = [
  { status: 'Aktiv', tittel: 'Aktive', Ikon: SjekkIkon, farge: 'bg-hops-600/15 text-hops-600' },
  { status: 'Prøveperiode', tittel: 'Prøveperiode', Ikon: BrukerPlussIkon, farge: 'bg-malt-500/20 text-malt-600' },
  { status: 'Inaktiv', tittel: 'Inaktive', Ikon: PauseIkon, farge: 'bg-bark-300/40 text-bark-700' },
]

function Oversikt() {
  const data = useData()
  const { skapere, innhold, utsendelser, innstillinger } = data
  const [lagretPeriode, setPeriodevalg] = useLokalTilstand(
    'kreatorhjelpen.periode.v1',
    STANDARD_PERIODEVALG,
  )
  const periodevalg = rensPeriodevalg(lagretPeriode)
  const { periode, forrige, forrigeTekst } = beregnPerioder(periodevalg)
  const venter = ventende(utsendelser)
  const antallLenge = venter.filter((u) => harVentetLenge(u.dager, innstillinger.ventetidDager)).length

  // Lengst siden siste kontakt øverst; skapere uten kontakt (dager = null) aller øverst.
  const trengerOppfolging = skapere
    .map((s) => ({ ...s, dager: s.sisteKontakt ? antallDagerSiden(s.sisteKontakt) : null }))
    .sort((a, b) => (b.dager ?? Infinity) - (a.dager ?? Infinity))

  const sisteInnhold = [...innhold]
    .sort((a, b) => b.dato.localeCompare(a.dato))
    .slice(0, MAKS_RADER)
  const skaperNavn = (id) => skapere.find((s) => s.id === id)?.navn

  return (
    <>
      <header className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[0.15em] text-malt-600 uppercase">
            {formaterLangDato(iDag())}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-bark-900 md:text-4xl">
            Oversikt
          </h1>
          <p className="mt-2 max-w-2xl text-bark-700">
            Slik går det med skaperne dine akkurat nå – hvem som har fått hva, og hvem som trenger
            en melding.
          </p>
        </div>
        <OversiktSok />
      </header>

      <section className="mb-8">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Etikett>Utvikling</Etikett>
            <p className="-mt-1 text-sm text-bark-700">
              {formaterSpenn(periode.fra, periode.til)} · sammenlignet med{' '}
              {formaterSpenn(forrige.fra, forrige.til)}
            </p>
          </div>
          <PeriodeKnapper valg={periodevalg} onEndre={setPeriodevalg} />
        </div>

        {periodevalg.type === 'egen' && (
          <EgenPeriode valg={periodevalg} periode={periode} onEndre={setPeriodevalg} />
        )}

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {NOKKELTALL.map(({ nokkel, tittel, datoer }) => {
            const alle = datoer(data)
            const naa = tellIPeriode(alle, periode)
            return (
              <div
                key={nokkel}
                className="rounded-xl border border-cream-300 bg-cream-50 p-6 shadow-sm"
              >
                <p className="text-sm font-medium text-bark-700">{tittel}</p>
                <p className="mt-2 font-serif text-4xl font-semibold">{naa}</p>
                <div className="mt-2">
                  <EndringMerke
                    naa={naa}
                    forrige={tellIPeriode(alle, forrige)}
                    forrigeTekst={forrigeTekst}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <Etikett>Status nå</Etikett>
      <div className="mb-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {statusKort.map(({ status, tittel, Ikon, farge }) => (
          <Link
            key={status}
            to={`/skapere?status=${encodeURIComponent(status)}`}
            className={`${kortStil} border-cream-300 hover:border-bark-300`}
          >
            <div>
              <p className="text-sm font-medium text-bark-700">{tittel}</p>
              <p className="mt-2 font-serif text-4xl font-semibold">
                {skapere.filter((s) => s.status === status).length}
              </p>
            </div>
            <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${farge}`}>
              <Ikon className="size-5" />
            </span>
          </Link>
        ))}

        <Link
          to="/utsendelser"
          className={`${kortStil} ${
            antallLenge > 0
              ? 'border-tomato-600/40 hover:border-tomato-600'
              : 'border-cream-300 hover:border-bark-300'
          }`}
        >
          <div>
            <p className="text-sm font-medium text-bark-700">Venter på innhold</p>
            <p className="mt-2 font-serif text-4xl font-semibold">{venter.length}</p>
            {antallLenge > 0 && (
              <p className="mt-1 text-xs font-medium text-tomato-600">
                {antallLenge} over {innstillinger.ventetidDager} dager
              </p>
            )}
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tomato-600/15 text-tomato-600">
            <PakkeIkon className="size-5" />
          </span>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Seksjon
          tittel="Trenger oppfølging"
          undertittel="Sortert etter hvor lenge siden du sist snakket med dem"
          handling={
            <Link
              to="/skapere"
              className="shrink-0 text-sm font-medium text-malt-600 hover:underline"
            >
              Alle skapere
            </Link>
          }
        >
          <div className="-mr-2 max-h-[26rem] overflow-y-auto pr-2">
            <OppfolgingListe skapere={trengerOppfolging} />
          </div>
        </Seksjon>

        <Seksjon
          tittel="Siste innhold"
          undertittel="Det skaperne har publisert i det siste. Nyeste først."
        >
          <ul className="divide-y divide-cream-200">
            {sisteInnhold.map((i) => (
              <li
                key={i.id}
                className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="min-w-0">
                  <p className="font-medium">{i.tittel}</p>
                  <p className="text-xs text-bark-700">
                    {skaperNavn(i.skaperId)} · {i.plattform} · {formaterDato(i.dato)}
                  </p>
                </div>
                <a
                  href={i.lenke}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 text-sm font-medium text-malt-600 hover:underline"
                >
                  Åpne innlegget ↗
                </a>
              </li>
            ))}
          </ul>
        </Seksjon>
      </div>
    </>
  )
}

export default Oversikt
