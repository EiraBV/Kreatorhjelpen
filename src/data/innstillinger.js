// Innstillinger som styrer oppfølging og visning i hele appen. Lagres i localStorage.

export const MIN_DAGER = 1
export const MAKS_DAGER = 365

export const STANDARD_INNSTILLINGER = {
  // Dager uten kontakt før en skaper automatisk regnes som inaktiv.
  inaktivEtterDager: 30,
  // Dager en utsendelse kan vente før den fremheves med rødt.
  ventetidDager: 14,
  skapervisning: 'kort',
  rapportperiode: 'uke',
}

export const SKAPERVISNINGER = [
  { verdi: 'kort', tekst: 'Kort' },
  { verdi: 'tabell', tekst: 'Tabell' },
]

export const RAPPORTPERIODER = [
  { verdi: 'uke', tekst: 'Uke' },
  { verdi: 'maaned', tekst: 'Måned' },
  { verdi: 'aar', tekst: 'År' },
]

export const erGyldigeDager = (n) => Number.isInteger(n) && n >= MIN_DAGER && n <= MAKS_DAGER

// Godtar lagrede innstillinger felt for felt, så én ugyldig verdi ikke nullstiller resten.
export function rensInnstillinger(v) {
  const s = STANDARD_INNSTILLINGER
  if (!v || typeof v !== 'object') return s
  return {
    inaktivEtterDager: erGyldigeDager(v.inaktivEtterDager) ? v.inaktivEtterDager : s.inaktivEtterDager,
    ventetidDager: erGyldigeDager(v.ventetidDager) ? v.ventetidDager : s.ventetidDager,
    skapervisning: SKAPERVISNINGER.some((x) => x.verdi === v.skapervisning)
      ? v.skapervisning
      : s.skapervisning,
    rapportperiode: RAPPORTPERIODER.some((x) => x.verdi === v.rapportperiode)
      ? v.rapportperiode
      : s.rapportperiode,
  }
}

// Eksempelbrukere for «Brukere og tilganger». Kun visning i prototypen.
export const ROLLER = [
  { navn: 'Admin', beskrivelse: 'Alt, også innstillinger og brukere' },
  { navn: 'Kan redigere', beskrivelse: 'Legge til og endre skapere, notater og utsendelser' },
  { navn: 'Kan se', beskrivelse: 'Se alt, men ikke endre noe' },
]

export const BRUKERE = [
  { id: 1, navn: 'Carsten', epost: 'carsten@example.no', rolle: 'Admin' },
  { id: 2, navn: 'Eira Bitnes Vikstøl', epost: 'eira@example.no', rolle: 'Kan redigere' },
  { id: 3, navn: 'Line Haugen', epost: 'line@example.no', rolle: 'Kan se' },
]
