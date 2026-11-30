export const primaerKnapp =
  'rounded-lg bg-bark-900 px-4 py-2 text-sm font-medium text-cream-50 transition-colors hover:bg-bark-700 disabled:cursor-not-allowed disabled:opacity-50'

export const sekundaerKnapp =
  'rounded-lg border border-cream-300 bg-cream-50 px-4 py-2 text-sm font-medium text-bark-800 transition-colors hover:border-bark-300'

export const smaaKort = 'rounded-lg border border-cream-200 bg-cream-100 p-4'

export const felt =
  'w-full rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 text-sm placeholder:text-bark-300 focus:border-malt-500 focus:ring-2 focus:ring-malt-500/30 focus:outline-none'

// Liten valgknapp (periodetype, sammenligning). Mørk når den er valgt.
export const liteChip = (valgt) =>
  `rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
    valgt
      ? 'border-bark-900 bg-bark-900 text-cream-50'
      : 'border-cream-300 bg-cream-50 text-bark-800 hover:border-bark-300'
  }`

// Diskret knapp med ikon, f.eks. «Eksporter».
export const eksportKnapp =
  'inline-flex items-center gap-2 rounded-lg border border-cream-300 bg-cream-50 px-3 py-1.5 text-sm font-medium text-bark-800 transition-colors hover:border-bark-300'
