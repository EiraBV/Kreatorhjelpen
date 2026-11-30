import { iPeriode } from './periode.js'

// Nøkkeltallene i «Utvikling» på oversikten. Hvert tall er antall hendelser
// (datoer) som faller innenfor perioden.
export const NOKKELTALL = [
  { nokkel: 'publiseringer', tittel: 'Publiseringer', datoer: (d) => d.innhold.map((i) => i.dato) },
  { nokkel: 'kontakter', tittel: 'Kontakter', datoer: (d) => d.kontakter.map((k) => k.dato) },
  {
    nokkel: 'utsendelser',
    tittel: 'Utsendelser sendt',
    datoer: (d) => d.utsendelser.map((u) => u.sendtDato),
  },
  {
    nokkel: 'mottatt',
    tittel: 'Innhold mottatt',
    datoer: (d) => d.utsendelser.map((u) => u.mottattDato),
  },
]

export const tellIPeriode = (datoer, periode) => datoer.filter((d) => iPeriode(d, periode)).length
