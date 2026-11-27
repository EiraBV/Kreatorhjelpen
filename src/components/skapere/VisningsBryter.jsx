import { RutenettIkon, TabellIkon } from '../Ikoner.jsx'

const VALG = [
  { visning: 'kort', tekst: 'Kort', Ikon: RutenettIkon },
  { visning: 'tabell', tekst: 'Tabell', Ikon: TabellIkon },
]

// Bryter mellom kort og tabell. Skjult på mobil, der kortene alltid vises.
function VisningsBryter({ visning, onEndre }) {
  return (
    <div
      role="group"
      aria-label="Visning"
      className="hidden rounded-full border border-cream-300 bg-cream-50 p-0.5 sm:inline-flex"
    >
      {VALG.map(({ visning: v, tekst, Ikon }) => (
        <button
          key={v}
          type="button"
          onClick={() => onEndre(v)}
          aria-pressed={visning === v}
          title={`Vis som ${tekst.toLowerCase()}`}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
            visning === v ? 'bg-bark-900 text-cream-50' : 'text-bark-800 hover:bg-cream-200'
          }`}
        >
          <Ikon className="size-3.5" />
          {tekst}
        </button>
      ))}
    </div>
  )
}

export default VisningsBryter
