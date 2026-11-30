// Datoer lagres som 'ÅÅÅÅ-MM-DD' og tolkes i lokal tid.

const datoFormat = new Intl.DateTimeFormat('nb-NO', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function tilDato(iso) {
  const [aar, mnd, dag] = iso.split('-').map(Number)
  return new Date(aar, mnd - 1, dag)
}

export function formaterDato(iso) {
  return datoFormat.format(tilDato(iso))
}

export function iDag() {
  return tilIso(new Date())
}

const langDatoFormat = new Intl.DateTimeFormat('nb-NO', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export function formaterLangDato(iso) {
  return langDatoFormat.format(tilDato(iso))
}

export function antallDagerSiden(iso) {
  return Math.round((tilDato(iDag()) - tilDato(iso)) / 86_400_000)
}

export function dagerSiden(iso) {
  const dager = antallDagerSiden(iso)
  if (dager === 0) return 'i dag'
  if (dager === 1) return 'i går'
  return `${dager} dager siden`
}

const maanedFormat = new Intl.DateTimeFormat('nb-NO', { month: 'long' })

// «2.–8. november», eller «27. oktober–2. november» når uken går over to måneder.
export function formaterUkeSpenn(startIso, sluttIso) {
  const start = tilDato(startIso)
  const slutt = tilDato(sluttIso)
  const mnd = (d) => maanedFormat.format(d)
  return start.getMonth() === slutt.getMonth()
    ? `${start.getDate()}.–${slutt.getDate()}. ${mnd(slutt)}`
    : `${start.getDate()}. ${mnd(start)}–${slutt.getDate()}. ${mnd(slutt)}`
}

export function tilIso(d) {
  const mnd = String(d.getMonth() + 1).padStart(2, '0')
  const dag = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mnd}-${dag}`
}

// Datoen for «n dager siden», som 'ÅÅÅÅ-MM-DD'. Brukes i mockdata som skal
// ha samme alder uansett når prototypen åpnes.
export function datoDagerSiden(n) {
  return leggTilDager(iDag(), -n)
}

export function leggTilDager(iso, n) {
  const d = tilDato(iso)
  d.setDate(d.getDate() + n)
  return tilIso(d)
}

// Antall dager fra og med «fra» til og med «til».
export function antallDagerIPeriode(fra, til) {
  return Math.round((tilDato(til) - tilDato(fra)) / 86_400_000) + 1
}

export const erIsoDato = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)

const spennFormat = new Intl.DateTimeFormat('nb-NO', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

// «17.–21. nov. 2026», «28. okt.–3. nov. 2026» eller «1. des. 2025–5. jan. 2026».
export function formaterSpenn(fraIso, tilIso) {
  if (fraIso === tilIso) return formaterDato(fraIso)
  return spennFormat.formatRange(tilDato(fraIso), tilDato(tilIso))
}

const langSpenn = new Intl.DateTimeFormat('nb-NO', { day: 'numeric', month: 'long' })
const langSpennMedAar = new Intl.DateTimeFormat('nb-NO', { day: 'numeric', month: 'long', year: 'numeric' })

// «3.–21. november». Året tas med når perioden ikke er i år eller går over et årsskifte.
export function formaterLangSpenn(fraIso, tilIso) {
  const fra = tilDato(fraIso)
  const til = tilDato(tilIso)
  const iAar = tilDato(iDag()).getFullYear()
  const medAar = fra.getFullYear() !== iAar || til.getFullYear() !== iAar
  const format = medAar ? langSpennMedAar : langSpenn
  return fraIso === tilIso ? format.format(fra) : format.formatRange(fra, til)
}

const maanedOgAarFormat = new Intl.DateTimeFormat('nb-NO', { month: 'long', year: 'numeric' })

export const formaterMaanedOgAar = (iso) => maanedOgAarFormat.format(tilDato(iso))

// ISO-ukenummer (uken med årets første torsdag er uke 1).
export function isoUke(iso) {
  const d = tilDato(iso)
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7))
  const forsteTorsdag = new Date(d.getFullYear(), 0, 4)
  return 1 + Math.round(((d - forsteTorsdag) / 86_400_000 - 3 + ((forsteTorsdag.getDay() + 6) % 7)) / 7)
}
