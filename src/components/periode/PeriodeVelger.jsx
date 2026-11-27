import { felt, liteChip } from '../stil.js'
import { datoDagerSiden, iDag } from '../../utils/dato.js'
import { PERIODETYPER, likeLangRettFor } from '../../utils/periode.js'

const STANDARD_EGEN_LENGDE = 30

const chip = (valgt) =>
  `rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
    valgt
      ? 'border-bark-900 bg-bark-900 text-cream-50'
      : 'border-cream-300 bg-cream-50 text-bark-800 hover:border-bark-300'
  }`

export function Datofelt({ etikett, verdi, onEndre, min }) {
  return (
    <label className="text-xs font-medium text-bark-700">
      {etikett}
      <input
        type="date"
        required
        min={min}
        max={iDag()}
        value={verdi ?? ''}
        // Et tømt felt ignoreres, så perioden aldri blir ugyldig.
        onChange={(e) => e.target.value && onEndre(e.target.value)}
        className={`${felt} mt-1`}
      />
    </label>
  )
}

export function PeriodeKnapper({ valg, onEndre }) {
  function velgType(type) {
    if (type === 'egen' && (!valg.egenFra || !valg.egenTil)) {
      onEndre({
        ...valg,
        type,
        egenFra: datoDagerSiden(STANDARD_EGEN_LENGDE - 1),
        egenTil: iDag(),
      })
    } else {
      onEndre({ ...valg, type })
    }
  }

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Velg periode">
      {PERIODETYPER.map((p) => (
        <button
          key={p.type}
          type="button"
          onClick={() => velgType(p.type)}
          aria-pressed={valg.type === p.type}
          className={chip(valg.type === p.type)}
        >
          {p.tekst}
        </button>
      ))}
    </div>
  )
}

// Fra–til-felt for egendefinert periode, og valg av hva den sammenlignes med.
export function EgenPeriode({ valg, periode, onEndre }) {
  const sett = (endring) => onEndre({ ...valg, ...endring })

  function velgSammenligning(sammenligning) {
    if (sammenligning === 'egen' && (!valg.sammenFra || !valg.sammenTil)) {
      const forslag = likeLangRettFor(periode)
      sett({ sammenligning, sammenFra: forslag.fra, sammenTil: forslag.til })
    } else {
      sett({ sammenligning })
    }
  }

  return (
    <div className="mb-4 rounded-lg border border-cream-200 bg-cream-100 p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:max-w-md">
        <Datofelt etikett="Fra" verdi={valg.egenFra} onEndre={(v) => sett({ egenFra: v })} />
        <Datofelt etikett="Til" verdi={valg.egenTil} onEndre={(v) => sett({ egenTil: v })} />
      </div>

      <p className="mt-4 mb-2 text-xs font-medium text-bark-700">Sammenlign med</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Sammenlign med">
        <button
          type="button"
          onClick={() => velgSammenligning('forrige')}
          aria-pressed={valg.sammenligning === 'forrige'}
          className={liteChip(valg.sammenligning === 'forrige')}
        >
          Like lang periode rett før
        </button>
        <button
          type="button"
          onClick={() => velgSammenligning('egen')}
          aria-pressed={valg.sammenligning === 'egen'}
          className={liteChip(valg.sammenligning === 'egen')}
        >
          Velg selv
        </button>
      </div>

      {valg.sammenligning === 'egen' && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:max-w-md">
          <Datofelt etikett="Sammenlign fra" verdi={valg.sammenFra} onEndre={(v) => sett({ sammenFra: v })} />
          <Datofelt etikett="Sammenlign til" verdi={valg.sammenTil} onEndre={(v) => sett({ sammenTil: v })} />
        </div>
      )}
    </div>
  )
}
