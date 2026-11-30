// Generert historikk for prototypen: publiseringer, kontakter, utsendelser og
// idéhendelser fra 1. januar for to år siden, så både «Dette året» og hele
// fjoråret kan sammenlignes med året før.
//
// Tallene lages med en fast «tilfeldig» rekkefølge (samme frø hver gang), så de
// blir like ved hver lasting. Datoene er relative til i dag. Aktiviteten øker litt
// over tid og varierer med årstiden (rolig om sommeren, mest i høstsesongen),
// så det blir variasjon mellom periodene og en tydelig utvikling mot i fjor.

import { MOTTATT } from './utsendelser.js'
import { antallDagerSiden, datoDagerSiden, iDag } from '../utils/dato.js'

// Første dato med data. Rapporten lar deg ikke bla lenger tilbake enn dette.
export const HISTORIKK_FRA = `${Number(iDag().slice(0, 4)) - 2}-01-01`
const DAGER_HISTORIKK = antallDagerSiden(HISTORIKK_FRA)

// mulberry32 – liten, forutsigbar tallgenerator.
function lagTilfeldig(frø) {
  let s = frø
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const velg = (tilfeldig, liste) => liste[Math.floor(tilfeldig() * liste.length)]

const titler = {
  Brygging: [
    'Brygg-dag: ny NEIPA', 'Smaking av årets første pils', 'Slik renser du bryggeutstyret',
    'Tørrhumling – mine beste tips', 'Fra malt til flaske på én dag', 'Prøvesmaking av hjemmebrygget stout',
    'Kveik-gjær i praksis', 'Spørsmål og svar om hjemmebrygging',
  ],
  Pizza: [
    'Fredagspizza i steinovnen', 'Deig med lang heving', 'Tre favoritt-toppinger',
    'Pizza bianca med poteter', 'Slik får du sprø bunn', 'Pizzakveld med vennene',
    'Test av ny pizzaspade', 'Margherita – helt enkel',
  ],
  BBQ: [
    'Lavt og sakte: pulled pork', 'Røykt laks på grillen', 'Grillguide for nybegynnere',
    'Brisket på 14 timer', 'Hjemmelaget BBQ-saus', 'Vinter-grilling på terrassen',
    'Røykeflis – hvilken tresort?', 'Spareribs med glaze',
  ],
}

const produkter = {
  Brygging: ['Humlepakke', 'Gjærpakke', 'Maltmiks', 'Hydrometer', 'Gjæringsbøtte', 'Flaskekorker og kapsler'],
  Pizza: ['Pizzastein', '00-mel', 'Pizzaspade', 'Ovnsthermometer', 'Deigskrape', 'Tomatsaus fra Italia'],
  BBQ: ['Røykeflis', 'Grillkrydder', 'Kjøttermometer', 'Grillhansker', 'Røykboks', 'Grillbørste'],
}

// Hvem som har vært aktive når, og hvor mye de publiserer (innlegg per måned).
// «start»/«slutt» er datoer der skaperen begynte og eventuelt sluttet å publisere.
const profiler = [
  { skaperId: 1, kategorier: ['Brygging'], plattformer: ['YouTube', 'Instagram'], perMaaned: 4 },
  { skaperId: 2, kategorier: ['Pizza'], plattformer: ['Instagram', 'TikTok'], perMaaned: 3.5, start: '2025-02-01' },
  { skaperId: 3, kategorier: ['BBQ'], plattformer: ['Facebook'], perMaaned: 2.5, start: '2026-09-25' },
  { skaperId: 4, kategorier: ['Brygging', 'BBQ'], plattformer: ['Blogg', 'Instagram'], perMaaned: 3.5 },
  { skaperId: 5, kategorier: ['Pizza', 'BBQ'], plattformer: ['YouTube'], perMaaned: 2, slutt: '2026-06-01' },
  { skaperId: 6, kategorier: ['Brygging', 'Pizza'], plattformer: ['TikTok', 'Instagram'], perMaaned: 4, start: '2026-10-10' },
]

// Dager siden start/slutt, avgrenset til historikken.
const startDager = (p) => Math.min(DAGER_HISTORIKK, p.start ? antallDagerSiden(p.start) : DAGER_HISTORIKK)
const sluttDager = (p) => (p.slutt ? Math.max(0, antallDagerSiden(p.slutt)) : 0)

// Fra ca. 60 % aktivitet da historikken starter til 100 % i dag.
const vekst = (dagerSiden) => 0.6 + 0.4 * (1 - dagerSiden / DAGER_HISTORIKK)

// Årstidsvariasjon per måned (jan–des): ferie i juli, høysesong før jul.
const SESONG = [0.9, 0.85, 1, 1, 1.1, 0.8, 0.55, 0.85, 1.1, 1.2, 1.3, 1.15]
const sesong = (dagerSiden) => SESONG[Number(datoDagerSiden(dagerSiden).slice(5, 7)) - 1]

const aktivitet = (dagerSiden) => vekst(dagerSiden) * sesong(dagerSiden)

function lagInnhold() {
  const tilfeldig = lagTilfeldig(2026)
  const liste = []
  let id = 1000
  for (const p of profiler) {
    for (let d = startDager(p); d >= sluttDager(p); d--) {
      if (tilfeldig() >= (p.perMaaned / 30) * aktivitet(d)) continue
      const kategori = velg(tilfeldig, p.kategorier)
      const plattform = velg(tilfeldig, p.plattformer)
      liste.push({
        id: id++,
        skaperId: p.skaperId,
        tittel: velg(tilfeldig, titler[kategori]),
        plattform,
        dato: datoDagerSiden(d),
        lenke: `https://example.no/innlegg/${id}`,
      })
    }
  }
  return liste
}

// Kontakter omtrent hver 4.–16. dag (sjeldnere i rolige perioder), fram til skaperens «siste kontakt» i mockdataene,
// så historikken ikke viser nyere kontakt enn det oversikten sier. Datoene for
// notatene regnes også som kontakter.
function lagKontakter(skapere, notater) {
  const tilfeldig = lagTilfeldig(1977)
  const liste = []
  let id = 1
  for (const p of profiler) {
    const sisteKontakt = skapere.find((s) => s.id === p.skaperId)?.sisteKontakt
    if (!sisteKontakt) continue
    const siste = antallDagerSiden(sisteKontakt)
    for (let d = startDager(p); d > siste; d -= Math.round((4 + tilfeldig() * 12) / aktivitet(d))) {
      liste.push({ id: id++, skaperId: p.skaperId, dato: datoDagerSiden(d) })
    }
    liste.push({ id: id++, skaperId: p.skaperId, dato: sisteKontakt })
  }
  const finnes = new Set(liste.map((k) => `${k.skaperId}:${k.dato}`))
  for (const n of notater) {
    if (finnes.has(`${n.skaperId}:${n.dato}`)) continue
    finnes.add(`${n.skaperId}:${n.dato}`)
    liste.push({ id: id++, skaperId: n.skaperId, dato: n.dato })
  }
  return liste
}

// Eldre utsendelser, alle med innhold mottatt. De som venter nå ligger i utsendelser.js.
function lagUtsendelser() {
  const tilfeldig = lagTilfeldig(4242)
  const liste = []
  let id = 1000
  for (const p of profiler) {
    const tidligst = Math.max(sluttDager(p), 40)
    for (let d = startDager(p) - 5; d > tidligst; d -= 30 + Math.floor(tilfeldig() * 60 / vekst(d))) {
      const kategori = velg(tilfeldig, p.kategorier)
      liste.push({
        id: id++,
        skaperId: p.skaperId,
        produkt: velg(tilfeldig, produkter[kategori]),
        sendtDato: datoDagerSiden(d),
        status: MOTTATT,
        mottattDato: datoDagerSiden(Math.max(0, d - 4 - Math.floor(tilfeldig() * 22))),
      })
    }
  }
  return liste
}

// Når ideer ble lagt til i og lagret fra Idébanken. Brukes bare til å telle per periode.
function lagIdehendelser() {
  const tilfeldig = lagTilfeldig(777)
  const liste = []
  let id = 1
  for (let d = DAGER_HISTORIKK; d >= 0; d--) {
    const dato = datoDagerSiden(d)
    if (tilfeldig() < 0.8 * aktivitet(d)) liste.push({ id: id++, type: 'ny', dato })
    if (tilfeldig() < 0.35 * aktivitet(d)) liste.push({ id: id++, type: 'lagret', dato })
  }
  return liste
}

export { lagIdehendelser, lagInnhold, lagKontakter, lagUtsendelser }
