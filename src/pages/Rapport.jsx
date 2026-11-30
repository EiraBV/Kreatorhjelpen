import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronNedIkon } from '../components/Ikoner.jsx'
import KategoriFilter from '../components/KategoriFilter.jsx'
import EksportKnapp from '../components/EksportKnapp.jsx'
import Melding from '../components/Melding.jsx'
import Sokefelt from '../components/Sokefelt.jsx'
import SammenligningVelger from '../components/periode/SammenligningVelger.jsx'
import Inspirasjonskilder from '../components/ukesrapport/Inspirasjonskilder.jsx'
import Kort from '../components/ukesrapport/Kort.jsx'
import TrendKort from '../components/ukesrapport/TrendKort.jsx'
import { HISTORIKK_FRA } from '../data/historikk.js'
import { kilder as startKilder } from '../data/kilder.js'
import { useData } from '../data/useData.js'
import {
  erIsoDato,
  formaterLangSpenn,
  formaterMaanedOgAar,
  formaterSpenn,
  iDag,
  isoUke,
} from '../utils/dato.js'
import {
  RAPPORTTYPER,
  STANDARD_RAPPORTVALG,
  beregnRapport,
  flyttAnker,
  flyttEgen,
  kalenderperiode,
  rensRapportvalg,
} from '../utils/periode.js'
import { csvSpenn, lastNedCsv, periodeIFilnavn } from '../utils/csv.js'
import { tellIPeriode } from '../utils/statistikk.js'
import { trenderForPeriode } from '../utils/trender.js'
import { useLokalTilstand } from '../utils/useLokalTilstand.js'
import { useMelding } from '../utils/useMelding.js'

const tall = [
  { nokkel: 'kontakter', tittel: 'Kontakter registrert', datoer: (d) => d.kontakter.map((k) => k.dato) },
  { nokkel: 'innhold', tittel: 'Innhold publisert', datoer: (d) => d.innhold.map((i) => i.dato) },
  {
    nokkel: 'nyeIdeer',
    tittel: 'Nye ideer',
    datoer: (d) => d.idehendelser.filter((h) => h.type === 'ny').map((h) => h.dato),
  },
  {
    nokkel: 'lagredeIdeer',
    tittel: 'Lagrede ideer',
    datoer: (d) => d.idehendelser.filter((h) => h.type === 'lagret').map((h) => h.dato),
  },
]

// Tekster som avhenger av periodetypen.
const NAA_TEKST = { uke: 'denne uken', maaned: 'denne måneden', aar: 'i år' }
const TILBAKE_TEKST = {
  uke: 'Tilbake til denne uken',
  maaned: 'Tilbake til denne måneden',
  aar: 'Tilbake til i år',
}
const SAMMENLIGN_VALG = {
  uke: [['forrige', 'Forrige uke'], ['ifjor', 'Samme uke i fjor'], ['egen', 'Velg selv']],
  maaned: [['forrige', 'Forrige måned'], ['ifjor', 'Samme måned i fjor'], ['egen', 'Velg selv']],
  aar: [['forrige', 'Forrige år'], ['egen', 'Velg selv']],
  egen: [
    ['forrige', 'Like lang periode rett før'],
    ['ifjor', 'Samme periode i fjor'],
    ['egen', 'Velg selv'],
  ],
}

// Teksten i lenken «Sammenlignet med …».
function lenkeTekst(valg) {
  if (valg.sammenligning === 'egen') return 'egen periode'
  if (valg.sammenligning === 'ifjor') {
    return { uke: 'samme uke i fjor', maaned: 'samme måned i fjor', egen: 'samme periode i fjor' }[valg.type]
  }
  return { uke: 'forrige uke', maaned: 'forrige måned', aar: 'fjoråret', egen: 'like lang periode før' }[
    valg.type
  ]
}

const iAar = () => iDag().slice(0, 4)

// «Uke 48 · 23.–29. november», «november 2026», «2026» eller «3.–21. november».
function overskrift(type, hel) {
  if (type === 'uke') return `Uke ${isoUke(hel.fra)} · ${formaterLangSpenn(hel.fra, hel.til)}`
  if (type === 'maaned') return formaterMaanedOgAar(hel.fra)
  if (type === 'aar') return hel.fra.slice(0, 4)
  return formaterLangSpenn(hel.fra, hel.til)
}

// Brukes i «Slik så … ut.» for perioder som er ferdige.
function navn(type, hel) {
  if (type === 'uke') {
    const aar = hel.til.slice(0, 4)
    return `uke ${isoUke(hel.fra)}${aar === iAar() ? '' : ` ${aar}`}`
  }
  if (type === 'maaned') return formaterMaanedOgAar(hel.fra)
  if (type === 'aar') return hel.fra.slice(0, 4)
  return 'perioden'
}

const prosentFormat = new Intl.NumberFormat('nb-NO', {
  style: 'percent',
  signDisplay: 'exceptZero',
  maximumFractionDigits: 0,
})

function formatFraPlattform(plattform) {
  return { YouTube: 'YouTube-video', Instagram: 'Story/Reel', TikTok: 'TikTok' }[plattform]
}

function ideFraTrend(trend) {
  return {
    id: Date.now(),
    trendId: trend.id,
    tittel: trend.tittel,
    kategori: trend.kategori,
    beskrivelse: trend.beskrivelse,
    anbefaltFormat: formatFraPlattform(trend.plattform),
    kilde: 'Trend',
    tildeltSkaperId: null,
    lagret: false,
    skjult: false,
    ny: true,
  }
}

const datoInput =
  'rounded-lg border border-cream-300 bg-cream-50 px-2 py-1 text-xs text-bark-800 focus:border-malt-500 focus:ring-2 focus:ring-malt-500/30 focus:outline-none'

const pilKnapp =
  'flex size-7 items-center justify-center rounded-full border border-cream-300 bg-cream-50 text-bark-800 transition-colors hover:border-bark-300 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-cream-300'

// Pil og farge viser retningen, men teksten (antall og prosent) sier det samme.
// Uten endring vises bare en dempet «±0».
function Endring({ naa, forrige, forrigeTekst }) {
  const endring = naa - forrige
  const opp = endring > 0
  const prosent = forrige > 0 ? ` (${prosentFormat.format(endring / forrige)})` : ''
  return (
    <div
      title={`${forrige} i ${forrigeTekst}`}
      className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1"
    >
      {endring === 0 ? (
        <span className="text-xs font-semibold text-bark-700">±0</span>
      ) : (
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
            opp ? 'bg-hops-600/15 text-hops-600' : 'bg-tomato-600/15 text-tomato-600'
          }`}
        >
          <span aria-hidden="true">{opp ? '↑' : '↓'}</span>
          <span className="sr-only">{opp ? 'Opp' : 'Ned'}</span> {Math.abs(endring)}
          {prosent}
        </span>
      )}
      <span className="text-xs text-bark-700">fra {forrigeTekst}</span>
    </div>
  )
}

function Rapport() {
  const data = useData()
  const { ideer, leggTilIde } = data
  const [kilder, setKilder] = useLokalTilstand('kreatorhjelpen.kilder.v1', startKilder)
  const [lagretValg, setLagretValg] = useLokalTilstand('kreatorhjelpen.rapport.v1', STANDARD_RAPPORTVALG)
  // Periodetypen starter alltid på standarden fra Innstillinger. Sammenligning og
  // egendefinerte datoer huskes som før.
  const [periodetype, setPeriodetype] = useState(() => data.innstillinger.rapportperiode)
  const valg = rensRapportvalg({ ...lagretValg, type: periodetype })
  function setValg(nytt) {
    setPeriodetype(nytt.type)
    setLagretValg(nytt)
  }
  const [sok, setSok] = useState('')
  const [kategori, setKategori] = useState('Alle')
  const [sokeParametre, setSokeParametre] = useSearchParams()
  const [melding, visMelding] = useMelding()

  // Perioden man har bladd til ligger i URL-en (?fra=2026-10-01). Uten gyldig
  // verdi vises inneværende periode, basert på dagens dato.
  const idag = iDag()
  const ankerParam = sokeParametre.get('fra')
  const anker =
    erIsoDato(ankerParam) && ankerParam <= idag && ankerParam >= HISTORIKK_FRA ? ankerParam : idag
  const rapport = beregnRapport(valg, anker, idag)
  const { hel, periode, forrige, forrigeTekst, erNaa } = rapport
  const erEgen = valg.type === 'egen'

  // Ikke bla lenger tilbake enn at både perioden og sammenligningen har data.
  const forrigeSteg = erEgen
    ? beregnRapport({ ...valg, egenFra: flyttEgen(hel, -1).fra, egenTil: flyttEgen(hel, -1).til }, anker, idag)
    : beregnRapport(valg, flyttAnker(valg.type, anker, -1), idag)
  const kanBlaTilbake =
    forrigeSteg.periode.fra >= HISTORIKK_FRA && forrigeSteg.forrige.fra >= HISTORIKK_FRA

  function bla(steg) {
    if (erEgen) {
      const ny = flyttEgen(hel, steg)
      setValg({ ...valg, egenFra: ny.fra, egenTil: ny.til < idag ? ny.til : idag })
      return
    }
    const nyttAnker = flyttAnker(valg.type, anker, steg)
    setSokeParametre(kalenderperiode(valg.type, nyttAnker).til >= idag ? {} : { fra: nyttAnker })
  }

  function velgType(type) {
    // Egendefinert starter på perioden som vises nå, så man kan justere derfra.
    if (type === 'egen') setValg({ ...valg, type, egenFra: periode.fra, egenTil: periode.til })
    else setValg({ ...valg, type })
  }

  function velgSammenligning(sammenligning) {
    if (sammenligning === 'egen') {
      setValg({ ...valg, sammenligning, sammenFra: forrige.fra, sammenTil: forrige.til })
    } else {
      setValg({ ...valg, sammenligning })
    }
  }

  const q = sok.trim().toLowerCase()
  const treff = (...felter) => !q || felter.some((f) => f.toLowerCase().includes(q))

  const trender = trenderForPeriode(periode, idag)
  const synligeTrender = trender.filter(
    (t) =>
      (kategori === 'Alle' || t.kategori === kategori) &&
      treff(t.tittel, t.beskrivelse, t.kilde, t.plattform),
  )
  const synligeKilder = kilder.filter((k) => treff(k.navn, k.adresse, k.type, k.kategori))

  const trendIderLagtTil = new Set(ideer.map((i) => i.trendId).filter(Boolean))

  // Tallene i kortene – brukes både til visning og eksport.
  const nokkeltall = tall.map(({ nokkel, tittel, datoer }) => {
    const alle = datoer(data)
    return { nokkel, tittel, naa: tellIPeriode(alle, periode), forrige: tellIPeriode(alle, forrige) }
  })

  function eksporter() {
    const filnavn = `kreatorhjelpen-rapport-${periodeIFilnavn(valg.type, hel)}.csv`
    const rader = [
      ['Nøkkeltall', 'Periode', 'Verdi', 'Sammenligningsperiode', 'Verdi sammenligning', 'Endring', 'Endring (%)'],
      ...nokkeltall.map((t) => [
        t.tittel,
        csvSpenn(periode),
        t.naa,
        csvSpenn(forrige),
        t.forrige,
        t.naa - t.forrige,
        t.forrige > 0 ? Math.round(((t.naa - t.forrige) / t.forrige) * 100) : '',
      ]),
    ]
    lastNedCsv(filnavn, rader)
    visMelding(`Lastet ned ${filnavn}`)
  }

  // Hva hvert sammenligningsvalg ville gitt, til datoene i valglisten.
  const alternativer = SAMMENLIGN_VALG[valg.type].map(([verdi, tekst]) => {
    const egenStart =
      verdi === 'egen' && (!valg.sammenFra || !valg.sammenTil)
        ? { sammenFra: forrige.fra, sammenTil: forrige.til }
        : {}
    const { forrige: p } = beregnRapport({ ...valg, ...egenStart, sammenligning: verdi }, anker, idag)
    return { verdi, tekst, periode: p }
  })

  // Liten forklaring ved siden av lenken, så datoene ikke ser feil ut.
  const merknad =
    erNaa && valg.sammenligning !== 'egen'
      ? `Tall til og med i dag, mot samme antall dager: ${formaterSpenn(forrige.fra, forrige.til)}`
      : formaterSpenn(forrige.fra, forrige.til)

  let undertittel
  if (erEgen) undertittel = 'Hva som har skjedd i valgt periode.'
  else if (erNaa) undertittel = `Hva som har skjedd ${NAA_TEKST[valg.type]}, og hva som trender akkurat nå.`
  else undertittel = `Slik så ${navn(valg.type, hel)} ut.`

  return (
    <>
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <div
            role="group"
            aria-label="Velg periodetype"
            className="inline-flex rounded-full border border-cream-300 bg-cream-50 p-0.5"
          >
            {RAPPORTTYPER.map((p) => (
              <button
                key={p.type}
                type="button"
                onClick={() => velgType(p.type)}
                aria-pressed={valg.type === p.type}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  valg.type === p.type
                    ? 'bg-bark-900 text-cream-50'
                    : 'text-bark-800 hover:bg-cream-200'
                }`}
              >
                {p.tekst}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => bla(-1)}
              disabled={!kanBlaTilbake}
              aria-label="Forrige periode"
              className={pilKnapp}
            >
              <ChevronNedIkon className="size-3.5 rotate-90" />
            </button>
            <button
              type="button"
              onClick={() => bla(1)}
              disabled={erNaa}
              aria-label="Neste periode"
              className={pilKnapp}
            >
              <ChevronNedIkon className="size-3.5 -rotate-90" />
            </button>
          </div>
          {erEgen ? (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                aria-label="Fra dato"
                min={HISTORIKK_FRA}
                max={idag}
                value={valg.egenFra ?? ''}
                onChange={(e) => e.target.value && setValg({ ...valg, egenFra: e.target.value })}
                className={datoInput}
              />
              <span aria-hidden="true" className="text-bark-700">
                –
              </span>
              <input
                type="date"
                aria-label="Til dato"
                min={HISTORIKK_FRA}
                max={idag}
                value={valg.egenTil ?? ''}
                onChange={(e) => e.target.value && setValg({ ...valg, egenTil: e.target.value })}
                className={datoInput}
              />
            </div>
          ) : (
            <p className="text-xs font-semibold tracking-[0.15em] text-malt-600 uppercase">
              {overskrift(valg.type, hel)}
            </p>
          )}
          {!erNaa && !erEgen && (
            <Link to="/rapport" className="text-xs font-medium text-malt-600 hover:underline">
              {TILBAKE_TEKST[valg.type]}
            </Link>
          )}
          <div className="ml-auto">
            <EksportKnapp onClick={eksporter} />
          </div>
        </div>
        <div className="mt-2 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0">
            <h1 className="font-serif text-3xl font-semibold text-bark-900 md:text-4xl">Rapport</h1>
            <p className="mt-2 max-w-2xl text-bark-700">{undertittel}</p>
          </div>
          <Sokefelt verdi={sok} onEndre={setSok} placeholder="Søk i trender og kilder" />
        </div>
      </header>

      <div className="mb-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {nokkeltall.map(({ nokkel, tittel, naa, forrige: forrigeVerdi }) => (
          <div
            key={nokkel}
            className="min-w-0 rounded-xl border border-cream-300 bg-cream-50 px-5 py-4 shadow-sm"
          >
            <p className="text-sm font-medium text-bark-700">{tittel}</p>
            <p className="mt-1 font-serif text-3xl font-semibold">{naa}</p>
            <Endring naa={naa} forrige={forrigeVerdi} forrigeTekst={forrigeTekst} />
          </div>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-bark-700">
        <SammenligningVelger
          tekst={lenkeTekst(valg)}
          valgt={valg.sammenligning}
          alternativer={alternativer}
          egen={{ sammenFra: valg.sammenFra, sammenTil: valg.sammenTil }}
          min={HISTORIKK_FRA}
          onVelg={velgSammenligning}
          onEndreEgen={(egen) => setValg({ ...valg, ...egen })}
        />
        <span>· {merknad}</span>
      </div>

      <div className="space-y-6">
        <Kort
          tittel="Hva som trender"
          undertittel={
            valg.type === 'uke'
              ? 'Plukket opp fra inspirasjonskildene dine'
              : 'Fra ukene i perioden – nyeste først'
          }
          handling={<KategoriFilter valgt={kategori} onVelg={setKategori} />}
        >
          {synligeTrender.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {synligeTrender.map((t) => (
                <TrendKort
                  key={t.id}
                  trend={t}
                  lagtTil={trendIderLagtTil.has(t.id)}
                  onGjorOmTilIde={() => leggTilIde(ideFraTrend(t))}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-bark-700">
              {trender.length === 0
                ? 'Ingen trender registrert for denne perioden. Trender lagres for de siste seks ukene.'
                : 'Ingen trender matcher søket.'}
            </p>
          )}
        </Kort>

        <Inspirasjonskilder
          kilder={synligeKilder}
          onLeggTil={(ny) => setKilder((liste) => [...liste, { id: Date.now(), ...ny }])}
          onSlett={(id) => setKilder((liste) => liste.filter((k) => k.id !== id))}
        />
      </div>

      <Melding melding={melding} />
    </>
  )
}

export default Rapport
