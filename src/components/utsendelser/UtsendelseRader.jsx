import { Link } from 'react-router-dom'
import { StatusMerke, VentetidMerke } from '../Merker.jsx'
import { sekundaerKnapp, smaaKort } from '../stil.js'
import { MOTTATT } from '../../data/utsendelser.js'
import { formaterDato } from '../../utils/dato.js'
import { formaterVentetid, harVentetLenge } from '../../utils/utsendelser.js'
import { useData } from '../../data/useData.js'

// Felles rader for oversiktslisten og profilsiden. «skaper» vises bare
// der listen inneholder flere skapere.

function Hva({ utsendelse, skaper, detalj }) {
  return (
    <div className="min-w-0">
      {skaper && (
        <Link to={`/skapere/${skaper.id}`} className="font-medium hover:text-bark-700 hover:underline">
          {skaper.navn}
        </Link>
      )}
      <p className={skaper ? 'text-sm' : 'font-medium'}>{utsendelse.produkt}</p>
      <p className="mt-0.5 text-xs text-bark-700">{detalj}</p>
    </div>
  )
}

export function VentendeRad({ utsendelse, skaper, onMottatt }) {
  const { innstillinger } = useData()
  return (
    <li className={`${smaaKort} flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`}>
      <Hva
        utsendelse={utsendelse}
        skaper={skaper}
        detalj={`Sendt ${formaterDato(utsendelse.sendtDato)}`}
      />
      <div className="flex shrink-0 items-center justify-between gap-3">
        <VentetidMerke lenge={harVentetLenge(utsendelse.dager, innstillinger.ventetidDager)}>
          {formaterVentetid(utsendelse.dager)}
        </VentetidMerke>
        <button type="button" onClick={() => onMottatt(utsendelse.id)} className={sekundaerKnapp}>
          Innhold mottatt
        </button>
      </div>
    </li>
  )
}

export function MottattRad({ utsendelse, skaper, onAngre }) {
  return (
    <li className={`${smaaKort} flex items-center justify-between gap-4`}>
      <Hva
        utsendelse={utsendelse}
        skaper={skaper}
        detalj={`Sendt ${formaterDato(utsendelse.sendtDato)} · mottatt ${formaterDato(utsendelse.mottattDato)}`}
      />
      <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-3">
        <StatusMerke status={MOTTATT} />
        <button
          type="button"
          onClick={() => onAngre(utsendelse.id)}
          className="text-xs font-medium text-malt-600 hover:underline"
        >
          Angre
        </button>
      </div>
    </li>
  )
}
