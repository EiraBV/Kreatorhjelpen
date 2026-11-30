import { Link } from 'react-router-dom'
import { Initialer, StatusMerke, VentetidMerke } from './Merker.jsx'
import { formaterDato } from '../utils/dato.js'
import { harVentetLenge } from '../utils/utsendelser.js'
import { useData } from '../data/useData.js'

// Bare det viktigste. Notater, kontaktinfo, kanaler og utsendelser ligger på profilsiden.
function SkaperKort({ skaper }) {
  const { innstillinger } = useData()
  return (
    <Link
      to={`/skapere/${skaper.id}`}
      className="flex flex-col rounded-xl border border-cream-300 bg-cream-50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-bark-300 hover:shadow-md focus-visible:ring-2 focus-visible:ring-malt-500 focus-visible:outline-none"
    >
      <div className="mb-4 flex items-center gap-3">
        <Initialer navn={skaper.navn} />
        <h2 className="min-w-0 flex-1 truncate font-serif text-lg font-semibold">{skaper.navn}</h2>
        <StatusMerke status={skaper.status} />
      </div>

      {skaper.ventende > 0 && (
        <div
          className="-mt-1 mb-4"
          title={`${skaper.ventende} utsendelse${skaper.ventende > 1 ? 'r' : ''} venter på innhold`}
        >
          <VentetidMerke lenge={harVentetLenge(skaper.dagerVentet, innstillinger.ventetidDager)}>
            Venter på innhold · {skaper.dagerVentet} d
          </VentetidMerke>
        </div>
      )}

      <dl className="mt-auto grid grid-cols-2 gap-3 border-t border-cream-200 pt-4 text-sm">
        <div>
          <dt className="text-xs text-bark-700">Siste kontakt</dt>
          <dd className="font-medium">{formaterDato(skaper.sisteKontakt)}</dd>
        </div>
        <div>
          <dt className="text-xs text-bark-700">Siste publisering</dt>
          <dd className="font-medium">
            {skaper.sistePublisering ? (
              formaterDato(skaper.sistePublisering)
            ) : (
              <span className="font-normal text-bark-700">Ingen ennå</span>
            )}
          </dd>
        </div>
      </dl>
    </Link>
  )
}

export default SkaperKort
