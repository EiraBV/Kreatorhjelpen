import { useMemo, useState } from 'react'
import { DataContext } from './useData.js'
import { NY_STATUS, lagKanal, skapere as startSkapere } from './skapere.js'
import { LAGT_TIL_AV, notater as startNotater } from './notater.js'
import { innhold as startInnhold } from './innhold.js'
import { MOTTATT, VENTER, utsendelser as startUtsendelser } from './utsendelser.js'
import { lagIdehendelser, lagInnhold, lagKontakter, lagUtsendelser } from './historikk.js'
import { ideer as startIdeer } from './ideer.js'
import { antallDagerSiden, iDag } from '../utils/dato.js'
import { rensInnstillinger, STANDARD_INNSTILLINGER } from './innstillinger.js'
import { useLokalTilstand } from '../utils/useLokalTilstand.js'

const startIdebank = () =>
  startIdeer.map((i) => ({ ...i, lagret: false, skjult: false, ny: false }))

const erUtsendelser = (v) =>
  Array.isArray(v) && v.every((u) => u && u.id && u.skaperId && u.produkt && u.sendtDato && u.status)
const erKontakter = (v) => Array.isArray(v) && v.every((k) => k && k.skaperId && k.dato)
const erIdehendelser = (v) => Array.isArray(v) && v.every((h) => h && h.type && h.dato)

// Håndskrevne eksempler + generert historikk bakover i tid (se historikk.js).
const lagStartInnhold = () => [...startInnhold, ...lagInnhold()]
const lagStartUtsendelser = () => [...startUtsendelser, ...lagUtsendelser()]
const lagStartKontakter = () => lagKontakter(startSkapere, startNotater)

// Falsk database. Skapere, notater, kontakter, utsendelser og Idébanken lagres i localStorage;
// innhold lever bare i minnet og nullstilles ved omlasting.
// Skapere uten kontakt på flere dager enn grensen vises som inaktive i hele appen.
// Den lagrede statusen endres ikke, så skaperen blir aktiv igjen ved neste kontakt
// eller hvis grensen økes.
function medAutomatiskStatus(skaper, grense) {
  if (skaper.status === 'Inaktiv' || !skaper.sisteKontakt) return skaper
  if (antallDagerSiden(skaper.sisteKontakt) <= grense) return skaper
  return { ...skaper, status: 'Inaktiv', automatiskInaktiv: true }
}

function DataProvider({ children }) {
  const [lagredeInnstillinger, setInnstillinger] = useLokalTilstand(
    'kreatorhjelpen.innstillinger.v1',
    STANDARD_INNSTILLINGER,
  )
  const innstillinger = rensInnstillinger(lagredeInnstillinger)
  const [lagredeSkapere, setSkapere] = useLokalTilstand('kreatorhjelpen.skapere.v3', startSkapere)
  const skapere = useMemo(
    () => lagredeSkapere.map((s) => medAutomatiskStatus(s, innstillinger.inaktivEtterDager)),
    [lagredeSkapere, innstillinger.inaktivEtterDager],
  )
  const [notater, setNotater] = useLokalTilstand('kreatorhjelpen.notater.v1', startNotater)
  const [innhold, setInnhold] = useState(lagStartInnhold)
  const [ideer, setIdeer] = useLokalTilstand('kreatorhjelpen.idebank.v1', startIdebank)
  // v2: utvidet med historikk. Gamle v1-data blir liggende urørt.
  const [utsendelser, setUtsendelser] = useLokalTilstand(
    'kreatorhjelpen.utsendelser.v2',
    lagStartUtsendelser,
    erUtsendelser,
  )
  // Én rad hver gang en idé legges til eller lagres, brukt i Rapport.
  const [idehendelser, setIdehendelser] = useLokalTilstand(
    'kreatorhjelpen.idehendelser.v2',
    lagIdehendelser,
    erIdehendelser,
  )
  // Én rad per kontakt, brukt til å telle kontakter per periode.
  const [kontakter, setKontakter] = useLokalTilstand(
    'kreatorhjelpen.kontakter.v2',
    lagStartKontakter,
    erKontakter,
  )

  function oppdaterSkaper(id, endring) {
    setSkapere((liste) => liste.map((s) => (s.id === id ? { ...s, ...endring(s) } : s)))
  }

  function registrerKontakt(skaperId) {
    oppdaterSkaper(skaperId, () => ({ sisteKontakt: iDag() }))
    setKontakter((liste) => [...liste, { id: Date.now(), skaperId, dato: iDag() }])
  }

  function leggTilNotat(skaperId, { tekst, kanal }) {
    setNotater((liste) => [
      { id: Date.now(), skaperId, dato: iDag(), kanal, tekst, lagtTilAv: LAGT_TIL_AV },
      ...liste,
    ])
    registrerKontakt(skaperId)
  }

  // Ny skaper fra skjemaet på skapersiden. Første kontakt er i dag, og et
  // eventuelt notat lagres som vanlig notat så det vises på profilen.
  function leggTilSkaper({ navn, plattform, brukernavn, kontakt, notat }) {
    const id = Date.now()
    const dato = iDag()
    const erEpost = kontakt.includes('@')
    const ny = {
      id,
      navn,
      kallenavn: '',
      rolle: '',
      status: NY_STATUS,
      kategorier: [],
      forsteKontakt: dato,
      sisteKontakt: dato,
      epost: erEpost ? kontakt : '',
      telefon: erEpost ? '' : kontakt,
      kanaler: brukernavn ? [lagKanal(plattform, brukernavn)] : [],
      produkterMottatt: [],
    }
    setSkapere((liste) => [...liste, ny])
    setKontakter((liste) => [...liste, { id, skaperId: id, dato }])
    if (notat) {
      setNotater((liste) => [
        { id, skaperId: id, dato, kanal: 'Første kontakt', tekst: notat, lagtTilAv: LAGT_TIL_AV },
        ...liste,
      ])
    }
    return ny
  }

  function leggTilInnhold(skaperId, nytt) {
    setInnhold((liste) => [{ id: Date.now(), skaperId, ...nytt }, ...liste])
  }

  function leggTilUtsendelse(skaperId, { produkt, sendtDato }) {
    setUtsendelser((liste) => [
      { id: Date.now(), skaperId, produkt, sendtDato, status: VENTER },
      ...liste,
    ])
  }

  function markerInnholdMottatt(id) {
    setUtsendelser((liste) =>
      liste.map((u) => (u.id === id ? { ...u, status: MOTTATT, mottattDato: iDag() } : u)),
    )
  }

  // Angre «Innhold mottatt», f.eks. ved feiltrykk.
  function markerVenter(id) {
    setUtsendelser((liste) =>
      liste.map((u) => {
        if (u.id !== id) return u
        const { mottattDato: _, ...resten } = u
        return { ...resten, status: VENTER }
      }),
    )
  }

  function loggIde(type, antall = 1) {
    const dato = iDag()
    const nye = Array.from({ length: antall }, () => ({
      id: `${Date.now()}-${Math.random()}`,
      type,
      dato,
    }))
    setIdehendelser((liste) => [...liste, ...nye])
  }

  function leggTilIde(ide) {
    setIdeer((liste) => [ide, ...liste])
    loggIde('ny')
    if (ide.lagret) loggIde('lagret')
  }

  function leggTilIdeer(nye) {
    setIdeer((liste) => [...nye, ...liste])
    loggIde('ny', nye.length)
  }

  // Som setIdeer for én idé, men teller med når en idé blir lagret.
  function oppdaterIde(id, endring) {
    const tidligere = ideer.find((i) => i.id === id)
    setIdeer((liste) => liste.map((i) => (i.id === id ? { ...i, ...endring } : i)))
    if (endring.lagret === true && tidligere && !tidligere.lagret) loggIde('lagret')
  }

  function oppdaterInnstillinger(endring) {
    setInnstillinger((v) => ({ ...rensInnstillinger(v), ...endring }))
  }

  function tilbakestillInnstillinger() {
    setInnstillinger(STANDARD_INNSTILLINGER)
  }

  const verdi = {
    innstillinger,
    oppdaterInnstillinger,
    tilbakestillInnstillinger,
    skapere,
    notater,
    innhold,
    kontakter,
    utsendelser,
    leggTilUtsendelse,
    markerInnholdMottatt,
    markerVenter,
    ideer,
    setIdeer,
    leggTilIde,
    leggTilIdeer,
    oppdaterIde,
    idehendelser,
    registrerKontakt,
    leggTilSkaper,
    leggTilNotat,
    leggTilInnhold,
  }

  return <DataContext.Provider value={verdi}>{children}</DataContext.Provider>
}

export default DataProvider
