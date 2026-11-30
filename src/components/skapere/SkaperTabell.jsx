import { Link, useNavigate } from 'react-router-dom'
import { Initialer, StatusMerke, VentetidMerke } from '../Merker.jsx'
import { formaterDato } from '../../utils/dato.js'
import { harVentetLenge } from '../../utils/utsendelser.js'
import { useData } from '../../data/useData.js'

const KOLONNER = [
  { felt: 'navn', tekst: 'Navn' },
  { felt: 'status', tekst: 'Status' },
  { felt: 'sisteKontakt', tekst: 'Siste kontakt' },
  { felt: 'sistePublisering', tekst: 'Siste publisering' },
  { felt: 'antallPublisert', tekst: 'Publiseringer', hoyre: true },
  { felt: 'dagerVentet', tekst: 'Venter på innhold' },
]

function Overskrift({ kolonne, kriterier, onSorter }) {
  const indeks = kriterier.findIndex((k) => k.felt === kolonne.felt)
  const kriterium = kriterier[indeks]
  const pil = kriterium ? (kriterium.retning === 'asc' ? '↑' : '↓') : null
  return (
    <th
      scope="col"
      aria-sort={
        indeks === 0 ? (kriterium.retning === 'asc' ? 'ascending' : 'descending') : undefined
      }
      className={`px-4 py-3 font-semibold whitespace-nowrap ${kolonne.hoyre ? 'text-right' : 'text-left'}`}
    >
      <button
        type="button"
        onClick={() => onSorter(kolonne.felt)}
        className={`inline-flex items-center gap-1 uppercase transition-colors hover:text-bark-900 ${
          kriterium ? 'text-bark-900' : ''
        }`}
      >
        {kolonne.tekst}
        {pil && (
          <span aria-hidden="true" className="text-malt-600">
            {pil}
            {/* Nummeret viser rekkefølgen når det sorteres på flere kolonner. */}
            {kriterier.length > 1 && <sup className="ml-0.5 text-[10px]">{indeks + 1}</sup>}
          </span>
        )}
      </button>
    </th>
  )
}

// Én skaper per rad. Hele raden kan klikkes; navnet er en vanlig lenke for tastatur.
function SkaperTabell({ skapere, kriterier, onSorter }) {
  const navigate = useNavigate()
  const { innstillinger } = useData()

  return (
    <div className="overflow-x-auto rounded-xl border border-cream-300 bg-cream-50 shadow-sm">
      <table className="w-full min-w-[46rem] text-sm">
        <thead className="border-b border-cream-200 text-xs tracking-wider text-bark-700">
          <tr>
            {KOLONNER.map((k) => (
              <Overskrift key={k.felt} kolonne={k} kriterier={kriterier} onSorter={onSorter} />
            ))}
          </tr>
        </thead>
        <tbody>
          {skapere.map((s) => (
            <tr
              key={s.id}
              onClick={() => navigate(`/skapere/${s.id}`)}
              className="cursor-pointer border-b border-cream-200 transition-colors last:border-b-0 hover:bg-cream-100"
            >
              <td className="px-4 py-3">
                <Link
                  to={`/skapere/${s.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-3 rounded-md font-medium focus-visible:ring-2 focus-visible:ring-malt-500 focus-visible:outline-none"
                >
                  <Initialer navn={s.navn} className="size-8 text-xs" />
                  <span className="truncate font-serif text-base font-semibold">{s.navn}</span>
                </Link>
              </td>
              <td className="px-4 py-3">
                <StatusMerke status={s.status} />
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                {s.sisteKontakt ? formaterDato(s.sisteKontakt) : <span className="text-bark-700">–</span>}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                {s.sistePublisering ? (
                  formaterDato(s.sistePublisering)
                ) : (
                  <span className="text-bark-700">–</span>
                )}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{s.antallPublisert}</td>
              <td className="px-4 py-3">
                {s.ventende > 0 ? (
                  <span
                    title={`${s.ventende} utsendelse${s.ventende > 1 ? 'r' : ''} venter på innhold`}
                  >
                    <VentetidMerke lenge={harVentetLenge(s.dagerVentet, innstillinger.ventetidDager)}>
                      Venter · {s.dagerVentet} d
                    </VentetidMerke>
                  </span>
                ) : (
                  <span className="text-bark-700">–</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default SkaperTabell
