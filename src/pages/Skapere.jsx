import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import KategoriFilter from '../components/KategoriFilter.jsx'
import Melding from '../components/Melding.jsx'
import SideTittel from '../components/SideTittel.jsx'
import SkaperKort from '../components/SkaperKort.jsx'
import Sokefelt from '../components/Sokefelt.jsx'
import SkaperEksport from '../components/skapere/SkaperEksport.jsx'
import SkaperTabell from '../components/skapere/SkaperTabell.jsx'
import SorteringsVelger from '../components/skapere/SorteringsVelger.jsx'
import VisningsBryter from '../components/skapere/VisningsBryter.jsx'
import NySkaperSkjema from '../components/skapere/NySkaperSkjema.jsx'
import { primaerKnapp } from '../components/stil.js'
import { useData } from '../data/useData.js'
import { STATUSER } from '../data/skapere.js'
import { csvDato, csvSpenn, lastNedCsv, periodeIFilnavn } from '../utils/csv.js'
import { STANDARD_PERIODEVALG, beregnPerioder, iPeriode } from '../utils/periode.js'
import { rensKriterier, sorterPaaKolonne, sorterSkapere } from '../utils/sortering.js'
import { ventetidPerSkaper } from '../utils/utsendelser.js'
import { useLokalTilstand } from '../utils/useLokalTilstand.js'
import { useMelding } from '../utils/useMelding.js'

function Skapere() {
  const { skapere, innhold, utsendelser, leggTilSkaper, innstillinger } = useData()
  const [visSkjema, setVisSkjema] = useState(false)
  const [lagretSortering, setSortering] = useLokalTilstand('kreatorhjelpen.sortering.v1', [])
  const sortering = rensKriterier(lagretSortering)
  const [eksportperiode, setEksportperiode] = useLokalTilstand(
    'kreatorhjelpen.skapereksport.v1',
    'maaned',
    (v) => ['uke', 'maaned', 'aar'].includes(v),
  )
  const [melding, visMelding] = useMelding()
  // Starter alltid på standardvisningen fra Innstillinger; bryteren gjelder til man forlater siden.
  const [visning, setVisning] = useState(innstillinger.skapervisning)
  const [sok, setSok] = useState('')
  const [kategori, setKategori] = useState('Alle')
  const [sokeParametre, setSokeParametre] = useSearchParams()
  const status = STATUSER.find((s) => s === sokeParametre.get('status'))
  const kunVentende = sokeParametre.get('venter') === '1'

  // Endrer ett filter i URL-en uten å fjerne de andre.
  function settParameter(navn, verdi) {
    setSokeParametre((p) => {
      const neste = new URLSearchParams(p)
      if (verdi) neste.set(navn, verdi)
      else neste.delete(navn)
      return neste
    })
  }

  const q = sok.trim().toLowerCase()
  // Antall publiseringer og nyeste publiseringsdato per skaper, hentet fra innholdet.
  const sistePublisering = {}
  const antallPublisert = {}
  for (const i of innhold) {
    antallPublisert[i.skaperId] = (antallPublisert[i.skaperId] ?? 0) + 1
    if (!sistePublisering[i.skaperId] || i.dato > sistePublisering[i.skaperId]) {
      sistePublisering[i.skaperId] = i.dato
    }
  }

  const ventetid = ventetidPerSkaper(utsendelser)
  const antallSomVenter = Object.keys(ventetid).length

  // Filtrer først, sorter deretter – så sorteringen gjelder uansett hvilket filter som er valgt.
  const filtrert = skapere
    .map((s) => ({
      ...s,
      sistePublisering: sistePublisering[s.id] ?? null,
      antallPublisert: antallPublisert[s.id] ?? 0,
      ventende: ventetid[s.id]?.antall ?? 0,
      dagerVentet: ventetid[s.id]?.dager ?? null,
    }))
    .filter((s) => {
      const treffKategori = kategori === 'Alle' || s.kategorier.includes(kategori)
      const treffSok =
        !q || [s.navn, s.kallenavn, s.rolle].some((felt) => felt?.toLowerCase().includes(q))
      const treffStatus = !status || s.status === status
      const treffVenter = !kunVentende || s.ventende > 0
      return treffKategori && treffSok && treffStatus && treffVenter
    })
  const sortert = sorterSkapere(filtrert, sortering)

  // Eksporterer listen slik den vises, med filter og sortering.
  function eksporter() {
    const { periode } = beregnPerioder({ ...STANDARD_PERIODEVALG, type: eksportperiode })
    const filnavn = `kreatorhjelpen-skapere-${periodeIFilnavn(eksportperiode, periode)}.csv`
    const rader = [
      [
        'Navn',
        'Status',
        'Siste kontakt',
        'Siste publisering',
        `Publiseringer ${csvSpenn(periode)}`,
        'Venter på innhold',
        'Antall som venter',
        'Lengste ventetid (dager)',
      ],
      ...sortert.map((s) => [
        s.navn,
        s.status,
        csvDato(s.sisteKontakt),
        csvDato(s.sistePublisering),
        innhold.filter((i) => i.skaperId === s.id && iPeriode(i.dato, periode)).length,
        s.ventende > 0 ? 'Ja' : 'Nei',
        s.ventende,
        s.dagerVentet ?? '',
      ]),
    ]
    lastNedCsv(filnavn, rader)
    visMelding(`Lastet ned ${filnavn} (${sortert.length} skapere)`)
  }

  function lagreNySkaper(skjema) {
    const ny = leggTilSkaper(skjema)
    setVisSkjema(false)
    // Fjern filtre som ville skjult den nye skaperen, så den vises med en gang.
    setSok('')
    setKategori('Alle')
    setSokeParametre({}, { replace: true })
    visMelding(`${ny.navn} er lagt til`)
  }

  return (
    <>
      <SideTittel
        tittel="Skapere"
        undertittel={`${skapere.length} skapere i nettverket`}
        handling={
          <div className="flex flex-wrap items-center gap-2">
            <SkaperEksport
              antall={sortert.length}
              periodetype={eksportperiode}
              onEndrePeriode={setEksportperiode}
              onEksporter={eksporter}
            />
            <button type="button" onClick={() => setVisSkjema(true)} className={primaerKnapp}>
              + Ny skaper
            </button>
          </div>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <KategoriFilter valgt={kategori} onVelg={setKategori} />
          <button
            type="button"
            onClick={() => settParameter('venter', kunVentende ? null : '1')}
            aria-pressed={kunVentende}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              kunVentende
                ? 'border-bark-900 bg-bark-900 text-cream-50'
                : 'border-cream-300 bg-cream-50 text-bark-800 hover:border-bark-300'
            }`}
          >
            Venter på innhold ({antallSomVenter})
          </button>
          <SorteringsVelger kriterier={sortering} onEndre={setSortering} />
          <VisningsBryter visning={visning} onEndre={setVisning} />
        </div>
        <Sokefelt
          verdi={sok}
          onEndre={setSok}
          placeholder="Søk etter navn, kallenavn eller rolle"
        />
      </div>

      {status && (
        <div className="-mt-2 mb-6 flex items-center gap-2 text-sm text-bark-700">
          Viser kun status:
          <button
            type="button"
            onClick={() => settParameter('status', null)}
            aria-label={`Fjern filteret ${status}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-bark-900 bg-bark-900 px-3 py-1 text-xs font-medium text-cream-50 hover:bg-bark-700"
          >
            {status}
            <span aria-hidden="true">✕</span>
          </button>
        </div>
      )}

      {sortert.length > 0 ? (
        <>
          {/* På mobil vises alltid kort, også når tabell er valgt. */}
          <div
            className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${visning === 'tabell' ? 'sm:hidden' : ''}`}
          >
            {sortert.map((s) => (
              <SkaperKort key={s.id} skaper={s} />
            ))}
          </div>
          {visning === 'tabell' && (
            <div className="hidden sm:block">
              <SkaperTabell
                skapere={sortert}
                kriterier={sortering}
                onSorter={(felt) => setSortering(sorterPaaKolonne(sortering, felt))}
              />
            </div>
          )}
        </>
      ) : (
        <p className="rounded-xl border border-dashed border-cream-300 p-10 text-center text-bark-700">
          Ingen skapere matcher søket.
        </p>
      )}

      {visSkjema && (
        <NySkaperSkjema onLagre={lagreNySkaper} onLukk={() => setVisSkjema(false)} />
      )}

      <Melding melding={melding} />
    </>
  )
}

export default Skapere
