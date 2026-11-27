import { STATUSER } from '../data/skapere.js'

// Et sorteringskriterium er { felt, retning }. Listen sorteres på første
// kriterium, og de neste brukes bare når skaperne er like på de foregående.

export const SORTERINGSVALG = [
  { felt: 'status', retning: 'asc', tekst: 'Status (aktive først)' },
  { felt: 'status', retning: 'desc', tekst: 'Status (inaktive først)' },
  { felt: 'sisteKontakt', retning: 'asc', tekst: 'Siste kontakt – eldst først' },
  { felt: 'sisteKontakt', retning: 'desc', tekst: 'Siste kontakt – nyest først' },
  { felt: 'sistePublisering', retning: 'asc', tekst: 'Siste publisering – eldst først' },
  { felt: 'sistePublisering', retning: 'desc', tekst: 'Siste publisering – nyest først' },
  { felt: 'antallPublisert', retning: 'desc', tekst: 'Antall publiseringer – flest først' },
  { felt: 'antallPublisert', retning: 'asc', tekst: 'Antall publiseringer – færrest først' },
  { felt: 'dagerVentet', retning: 'desc', tekst: 'Venter på innhold – lengst ventet først' },
  { felt: 'navn', retning: 'asc', tekst: 'Navn (A–Å)' },
  { felt: 'navn', retning: 'desc', tekst: 'Navn (Å–A)' },
]

export const valgNokkel = ({ felt, retning }) => `${felt}:${retning}`

export function finnValg(nokkel) {
  return SORTERINGSVALG.find((v) => valgNokkel(v) === nokkel)
}

// Manglende dato regnes som eldst, slik «Trenger oppfølging» på oversikten gjør.
function sammenlignDato(a, b) {
  if (a === b) return 0
  if (!a) return -1
  if (!b) return 1
  return a.localeCompare(b)
}

const statusRang = (status) => {
  const i = STATUSER.indexOf(status)
  return i === -1 ? STATUSER.length : i
}

const sammenlign = {
  status: (a, b) => statusRang(a.status) - statusRang(b.status),
  sisteKontakt: (a, b) => sammenlignDato(a.sisteKontakt, b.sisteKontakt),
  sistePublisering: (a, b) => sammenlignDato(a.sistePublisering, b.sistePublisering),
  antallPublisert: (a, b) => (a.antallPublisert ?? 0) - (b.antallPublisert ?? 0),
  // Skapere uten noe som venter havner nederst.
  dagerVentet: (a, b) => (a.dagerVentet ?? -1) - (b.dagerVentet ?? -1),
  navn: (a, b) => a.navn.localeCompare(b.navn, 'nb'),
}

// Sorteringen er stabil, så like skapere beholder rekkefølgen fra mockdataene.
export function sorterSkapere(skapere, kriterier) {
  if (kriterier.length === 0) return skapere
  return [...skapere].sort((a, b) => {
    for (const { felt, retning } of kriterier) {
      const r = sammenlign[felt](a, b)
      if (r !== 0) return retning === 'desc' ? -r : r
    }
    return 0
  })
}

// Godtar bare kjente valg og ett kriterium per felt. Alt annet fra
// localStorage (gammelt format, manuelt endret osv.) blir forkastet.
export function rensKriterier(verdi) {
  if (!Array.isArray(verdi)) return []
  const sett = new Set()
  return verdi.filter((k) => {
    if (!k || !finnValg(valgNokkel(k)) || sett.has(k.felt)) return false
    sett.add(k.felt)
    return true
  }).map(({ felt, retning }) => ({ felt, retning }))
}

// Klikk på en kolonneoverskrift i tabellen. Er kolonnen allerede første
// kriterium, snus retningen (hvis det finnes et valg for begge retninger).
// Ellers blir kolonnen første kriterium – med retningen den allerede hadde,
// eller standardretningen – og de andre kriteriene beholdes etter den.
// Det er samme liste som sorteringsmenyen bruker, så de viser alltid det samme.
export function sorterPaaKolonne(kriterier, felt) {
  const forste = kriterier[0]
  const resten = kriterier.filter((k) => k.felt !== felt)
  if (forste?.felt === felt) {
    const motsatt = forste.retning === 'asc' ? 'desc' : 'asc'
    if (!finnValg(valgNokkel({ felt, retning: motsatt }))) return kriterier
    return [{ felt, retning: motsatt }, ...resten]
  }
  const retning =
    kriterier.find((k) => k.felt === felt)?.retning ??
    SORTERINGSVALG.find((v) => v.felt === felt).retning
  return [{ felt, retning }, ...resten]
}
