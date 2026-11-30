import { SjekkIkon } from './Ikoner.jsx'

// Liten bekreftelse nederst på skjermen (over Idéhjelper-knappen på mobil). Området finnes alltid, så skjermlesere
// leser opp meldingen når den dukker opp.
function Melding({ melding }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-40 sm:bottom-6 flex justify-center px-4"
    >
      {melding && (
        <p
          key={melding.id}
          className="flex max-w-full items-center gap-2 rounded-full bg-bark-900 px-4 py-2 text-sm text-cream-50 shadow-lg"
        >
          <SjekkIkon className="size-4 shrink-0 text-malt-500" />
          <span className="truncate">{melding.tekst}</span>
        </p>
      )}
    </div>
  )
}

export default Melding
