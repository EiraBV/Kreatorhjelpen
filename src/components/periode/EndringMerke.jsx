// Endring mot sammenligningsperioden, i antall og prosent. Pil og farge
// forsterker, men teksten (+/−, «Uendret») sier det samme uten farge.

const antallFormat = new Intl.NumberFormat('nb-NO', { signDisplay: 'exceptZero' })
const prosentFormat = new Intl.NumberFormat('nb-NO', {
  style: 'percent',
  signDisplay: 'exceptZero',
  maximumFractionDigits: 0,
})

const stil = {
  opp: 'bg-hops-600/15 text-hops-600',
  ned: 'bg-tomato-600/15 text-tomato-600',
  lik: 'bg-bark-300/40 text-bark-700',
}

function EndringMerke({ naa, forrige, forrigeTekst }) {
  const endring = naa - forrige
  const retning = endring > 0 ? 'opp' : endring < 0 ? 'ned' : 'lik'

  let tekst
  if (endring === 0) tekst = `Uendret fra ${forrigeTekst}`
  else if (forrige === 0) tekst = `${antallFormat.format(endring)} fra ${forrigeTekst} (0 da)`
  else {
    tekst = `${antallFormat.format(endring)} (${prosentFormat.format(endring / forrige)}) fra ${forrigeTekst}`
  }

  return (
    <span
      title={`${forrige} i ${forrigeTekst}`}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${stil[retning]}`}
    >
      <span aria-hidden="true">{{ opp: '↑', ned: '↓', lik: '→' }[retning]}</span>
      <span className="sr-only">{{ opp: 'Økning: ', ned: 'Nedgang: ', lik: '' }[retning]}</span>
      {tekst}
    </span>
  )
}

export default EndringMerke
