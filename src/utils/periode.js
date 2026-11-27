import { antallDagerIPeriode, erIsoDato, iDag, leggTilDager, tilDato, tilIso } from './dato.js'

// En periode er { fra, til } med datoer som 'ÅÅÅÅ-MM-DD', begge inkludert.
//
// «Denne uken/måneden/året» går fra starten av perioden til og med i dag.
// Sammenligningen er like-for-like: samme antall dager inn i forrige periode
// (f.eks. mandag–torsdag forrige uke når det er torsdag i dag). Ellers ville
// en halvferdig uke alltid sett dårligere ut enn en hel.

export const PERIODETYPER = [
  { type: 'uke', tekst: 'Denne uken', forrige: 'forrige uke' },
  { type: 'maaned', tekst: 'Denne måneden', forrige: 'forrige måned' },
  { type: 'aar', tekst: 'Dette året', forrige: 'i fjor' },
  { type: 'egen', tekst: 'Egendefinert', forrige: 'forrige periode' },
]

export const STANDARD_PERIODEVALG = {
  type: 'uke',
  egenFra: null,
  egenTil: null,
  // 'forrige' = like lang periode rett før, 'egen' = valgt av brukeren.
  sammenligning: 'forrige',
  sammenFra: null,
  sammenTil: null,
}

const sisteDagIMaaned = (aar, mnd) => new Date(aar, mnd + 1, 0).getDate()

// Samme dag i en annen måned, men aldri forbi månedens siste dag (31. mars → 28./29. feb).
function sammeDagI(aar, mnd, dag) {
  return tilIso(new Date(aar, mnd, Math.min(dag, sisteDagIMaaned(aar, mnd))))
}

function inneværende(type, idag) {
  const d = tilDato(idag)
  if (type === 'uke') {
    const dagerSidenMandag = (d.getDay() + 6) % 7
    return { fra: leggTilDager(idag, -dagerSidenMandag), til: idag }
  }
  if (type === 'maaned') return { fra: tilIso(new Date(d.getFullYear(), d.getMonth(), 1)), til: idag }
  return { fra: tilIso(new Date(d.getFullYear(), 0, 1)), til: idag }
}

function forrigeTilsvarende(type, periode) {
  if (type === 'uke') {
    return { fra: leggTilDager(periode.fra, -7), til: leggTilDager(periode.til, -7) }
  }
  const til = tilDato(periode.til)
  if (type === 'maaned') {
    const aar = til.getMonth() === 0 ? til.getFullYear() - 1 : til.getFullYear()
    const mnd = (til.getMonth() + 11) % 12
    return { fra: tilIso(new Date(aar, mnd, 1)), til: sammeDagI(aar, mnd, til.getDate()) }
  }
  const aar = til.getFullYear() - 1
  return { fra: tilIso(new Date(aar, 0, 1)), til: sammeDagI(aar, til.getMonth(), til.getDate()) }
}

// En like lang periode som slutter dagen før «periode» starter.
export function likeLangRettFor(periode) {
  const lengde = antallDagerIPeriode(periode.fra, periode.til)
  const til = leggTilDager(periode.fra, -1)
  return { fra: leggTilDager(til, -(lengde - 1)), til }
}

// Sørger for at fra kommer før til, uansett rekkefølgen datoene ble valgt i.
const ordnet = (a, b) => (a <= b ? { fra: a, til: b } : { fra: b, til: a })

// Rydder opp i det som ligger i localStorage, så ugyldige verdier gir standardvalget.
export function rensPeriodevalg(v) {
  if (!v || typeof v !== 'object' || !PERIODETYPER.some((p) => p.type === v.type)) {
    return STANDARD_PERIODEVALG
  }
  const dato = (x) => (erIsoDato(x) ? x : null)
  const valg = {
    type: v.type,
    egenFra: dato(v.egenFra),
    egenTil: dato(v.egenTil),
    sammenligning: v.sammenligning === 'egen' ? 'egen' : 'forrige',
    sammenFra: dato(v.sammenFra),
    sammenTil: dato(v.sammenTil),
  }
  if (valg.type === 'egen' && (!valg.egenFra || !valg.egenTil)) return STANDARD_PERIODEVALG
  return valg
}

// Gjør et periodevalg om til faktiske datoer: { periode, forrige, forrigeTekst }.
export function beregnPerioder(valg, idag = iDag()) {
  const type = PERIODETYPER.find((p) => p.type === valg.type)
  if (valg.type !== 'egen') {
    const periode = inneværende(valg.type, idag)
    return { periode, forrige: forrigeTilsvarende(valg.type, periode), forrigeTekst: type.forrige }
  }
  const periode = ordnet(valg.egenFra, valg.egenTil)
  if (valg.sammenligning === 'egen' && valg.sammenFra && valg.sammenTil) {
    return {
      periode,
      forrige: ordnet(valg.sammenFra, valg.sammenTil),
      forrigeTekst: 'sammenligningsperioden',
    }
  }
  return { periode, forrige: likeLangRettFor(periode), forrigeTekst: type.forrige }
}

export const iPeriode = (iso, { fra, til }) => Boolean(iso) && iso >= fra && iso <= til

// ---------------------------------------------------------------------------
// Rapport: hele kalenderperioder man kan bla mellom (uke 45, november 2026, 2026)
// og et valgfritt sammenligningsgrunnlag.

export const RAPPORTTYPER = [
  { type: 'uke', tekst: 'Uke' },
  { type: 'maaned', tekst: 'Måned' },
  { type: 'aar', tekst: 'År' },
  { type: 'egen', tekst: 'Egendefinert' },
]

const SAMMENLIGNINGER = ['forrige', 'ifjor', 'egen']

export const STANDARD_RAPPORTVALG = {
  type: 'uke',
  // 'forrige' = forrige tilsvarende periode, 'ifjor' = samme periode i fjor, 'egen' = valgt selv.
  sammenligning: 'forrige',
  egenFra: null,
  egenTil: null,
  sammenFra: null,
  sammenTil: null,
}

export function rensRapportvalg(v) {
  if (!v || typeof v !== 'object' || !RAPPORTTYPER.some((p) => p.type === v.type)) {
    return STANDARD_RAPPORTVALG
  }
  const dato = (x) => (erIsoDato(x) ? x : null)
  const valg = {
    type: v.type,
    sammenligning: SAMMENLIGNINGER.includes(v.sammenligning) ? v.sammenligning : 'forrige',
    egenFra: dato(v.egenFra),
    egenTil: dato(v.egenTil),
    sammenFra: dato(v.sammenFra),
    sammenTil: dato(v.sammenTil),
  }
  if (valg.type === 'egen' && (!valg.egenFra || !valg.egenTil)) valg.type = 'uke'
  if (valg.sammenligning === 'egen' && (!valg.sammenFra || !valg.sammenTil)) {
    valg.sammenligning = 'forrige'
  }
  // «Samme periode i fjor» er det samme som «forrige» for år.
  if (valg.type === 'aar' && valg.sammenligning === 'ifjor') valg.sammenligning = 'forrige'
  return valg
}

// Hele uken (mandag–søndag), måneden eller året som inneholder «anker».
export function kalenderperiode(type, anker) {
  const d = tilDato(anker)
  if (type === 'uke') {
    const fra = leggTilDager(anker, -((d.getDay() + 6) % 7))
    return { fra, til: leggTilDager(fra, 6) }
  }
  if (type === 'maaned') {
    return {
      fra: tilIso(new Date(d.getFullYear(), d.getMonth(), 1)),
      til: tilIso(new Date(d.getFullYear(), d.getMonth() + 1, 0)),
    }
  }
  return { fra: tilIso(new Date(d.getFullYear(), 0, 1)), til: tilIso(new Date(d.getFullYear(), 11, 31)) }
}

// Første dag i perioden «steg» uker/måneder/år fra «anker».
export function flyttAnker(type, anker, steg) {
  const { fra } = kalenderperiode(type, anker)
  const d = tilDato(fra)
  if (type === 'uke') return leggTilDager(fra, 7 * steg)
  if (type === 'maaned') return tilIso(new Date(d.getFullYear(), d.getMonth() + steg, 1))
  return tilIso(new Date(d.getFullYear() + steg, 0, 1))
}

// Like lang periode «steg» ganger lengden fram eller tilbake.
export function flyttEgen(periode, steg) {
  const lengde = antallDagerIPeriode(periode.fra, periode.til)
  return { fra: leggTilDager(periode.fra, steg * lengde), til: leggTilDager(periode.til, steg * lengde) }
}

function ettAarTidligere(type, periode) {
  // 52 uker tilbake gir samme ukedager og (nesten alltid) samme ukenummer.
  if (type === 'uke') return { fra: leggTilDager(periode.fra, -364), til: leggTilDager(periode.til, -364) }
  const flytt = (iso) => {
    const d = tilDato(iso)
    return sammeDagI(d.getFullYear() - 1, d.getMonth(), d.getDate())
  }
  return { fra: flytt(periode.fra), til: flytt(periode.til) }
}

const FORRIGE_TEKST = { uke: 'forrige uke', maaned: 'forrige måned', aar: 'i fjor', egen: 'forrige periode' }
const IFJOR_TEKST = { uke: 'samme uke i fjor', maaned: 'samme måned i fjor', aar: 'i fjor', egen: 'samme periode i fjor' }

// { hel, periode, forrige, forrigeTekst, erNaa }. «hel» er hele kalenderperioden
// (til overskriften), «periode» er avgrenset til i dag. For inneværende periode
// sammenlignes samme antall dager, så en halvferdig uke ikke ser dårligere ut.
export function beregnRapport(valg, anker, idag = iDag()) {
  const hel = valg.type === 'egen' ? ordnet(valg.egenFra, valg.egenTil) : kalenderperiode(valg.type, anker)
  const periode = { fra: hel.fra, til: hel.til < idag ? hel.til : idag }
  const erNaa = hel.til >= idag

  let forrige
  let forrigeTekst
  if (valg.sammenligning === 'egen') {
    forrige = ordnet(valg.sammenFra, valg.sammenTil)
    forrigeTekst = 'sammenligningsperioden'
  } else if (valg.sammenligning === 'ifjor') {
    forrige = ettAarTidligere(valg.type, periode)
    forrigeTekst = IFJOR_TEKST[valg.type]
  } else {
    forrige = valg.type === 'egen' ? likeLangRettFor(periode) : forrigeTilsvarende(valg.type, periode)
    forrigeTekst = FORRIGE_TEKST[valg.type]
  }
  return { hel, periode, forrige, forrigeTekst, erNaa }
}
