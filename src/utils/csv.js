import { isoUke, leggTilDager } from './dato.js'

// CSV for norsk Excel: semikolon som skilletegn, UTF-8 med BOM (så æøå vises
// riktig), CRLF som linjeskift og datoer som dd.mm.åååå.

function celle(verdi) {
  if (verdi === null || verdi === undefined) return ''
  if (typeof verdi === 'number') return String(verdi)
  let s = String(verdi)
  // Hindrer at tekst som starter med = + @ tolkes som formel i Excel.
  if (/^[=+@\t\r]/.test(s)) s = `'${s}`
  return /[;"\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
}

export function lagCsv(rader) {
  return `﻿${rader.map((rad) => rad.map(celle).join(';')).join('\r\n')}\r\n`
}

export function lastNedCsv(filnavn, rader) {
  const blob = new Blob([lagCsv(rader)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const lenke = document.createElement('a')
  lenke.href = url
  lenke.download = filnavn
  document.body.appendChild(lenke)
  lenke.click()
  lenke.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// 'ÅÅÅÅ-MM-DD' → 'dd.mm.åååå'
export function csvDato(iso) {
  if (!iso) return ''
  const [aar, mnd, dag] = iso.split('-')
  return `${dag}.${mnd}.${aar}`
}

export const csvSpenn = ({ fra, til }) =>
  fra === til ? csvDato(fra) : `${csvDato(fra)}–${csvDato(til)}`

// Perioden slik den står i filnavnet: «uke48-2026», «2026-11», «2026» eller
// «2026-11-03_2026-11-21». Ukeåret er året til ukens torsdag (ISO-uke).
export function periodeIFilnavn(type, periode) {
  if (type === 'uke') return `uke${isoUke(periode.fra)}-${leggTilDager(periode.fra, 3).slice(0, 4)}`
  if (type === 'maaned') return periode.fra.slice(0, 7)
  if (type === 'aar') return periode.fra.slice(0, 4)
  return `${periode.fra}_${periode.til}`
}
