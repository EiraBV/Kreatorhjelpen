// Prototypedata – ingen backend. Erstatt med ekte navn ved behov.
// «sisteKontakt» er relativ til i dag, så oversikten alltid har en blanding av
// nylige og gamle kontakter, og kontakthistorikken (historikk.js) henger sammen.

import { datoDagerSiden } from '../utils/dato.js'

export const NY_STATUS = 'Ny'
export const STATUSER = [NY_STATUS, 'Aktiv', 'Prøveperiode', 'Inaktiv']
export const PLATTFORMER = ['Instagram', 'TikTok', 'YouTube', 'Annet']

const PROFILADRESSE = {
  Instagram: (b) => `https://instagram.com/${b}`,
  TikTok: (b) => `https://tiktok.com/@${b}`,
  YouTube: (b) => `https://youtube.com/@${b}`,
}

// Lager en kanal fra skjemaet. Godtar både en hel lenke og et brukernavn (med eller uten @).
// For «Annet» uten lenke lagres bare teksten.
export function lagKanal(plattform, brukernavn) {
  const verdi = brukernavn.trim()
  if (/^https?:\/\//i.test(verdi)) return { plattform, lenke: verdi }
  const navn = verdi.replace(/^@/, '')
  const adresse = PROFILADRESSE[plattform]
  return adresse ? { plattform, lenke: adresse(navn), brukernavn: `@${navn}` } : { plattform, brukernavn: verdi }
}

export const KATEGORIER = ['Brygging', 'Pizza', 'BBQ']

export const skapere = [
  {
    id: 1,
    navn: 'Martin Holm',
    kallenavn: 'Humlemartin',
    rolle: 'Hjemmebrygger',
    status: 'Aktiv',
    kategorier: ['Brygging'],
    sisteKontakt: datoDagerSiden(2),
    epost: 'martin.holm@example.no',
    telefon: '912 34 567',
    kanaler: [
      { plattform: 'Instagram', lenke: 'https://instagram.com/humlemartin' },
      { plattform: 'YouTube', lenke: 'https://youtube.com/@humlemartin' },
    ],
    avtale: 'Ambassadøravtale – 2 innlegg i måneden mot produkter og 10 % provisjon',
    nesteEvaluering: '2027-01-15',
    produkterMottatt: [
      { navn: 'Grainfather G30', dato: '2026-03-12' },
      { navn: 'Humlepakke – amerikansk IPA', dato: '2026-09-04' },
    ],
  },
  {
    id: 2,
    navn: 'Ingrid Solberg',
    kallenavn: 'Pizzaingrid',
    rolle: 'Pizzabaker',
    status: 'Aktiv',
    kategorier: ['Pizza'],
    sisteKontakt: datoDagerSiden(6),
    epost: 'ingrid@example.no',
    telefon: '934 56 781',
    kanaler: [
      { plattform: 'Instagram', lenke: 'https://instagram.com/pizzaingrid' },
      { plattform: 'TikTok', lenke: 'https://tiktok.com/@pizzaingrid' },
    ],
    avtale: 'Produktavtale – innhold etter eget ønske, ingen fast frekvens',
    nesteEvaluering: '2026-12-01',
    produkterMottatt: [
      { navn: 'Ooni Koda 16', dato: '2026-04-20' },
      { navn: 'Pizzastein og spade', dato: '2026-08-11' },
    ],
  },
  {
    id: 3,
    navn: 'Jonas Berg',
    kallenavn: 'Røykjonas',
    rolle: 'Grillmester',
    status: 'Prøveperiode',
    kategorier: ['BBQ'],
    sisteKontakt: datoDagerSiden(19),
    epost: 'jonas.berg@example.no',
    telefon: '958 12 340',
    kanaler: [{ plattform: 'Facebook', lenke: 'https://facebook.com/roykjonas' }],
    avtale: 'Prøveperiode i 3 måneder – 1 innlegg per produkt',
    nesteEvaluering: '2026-11-20',
    produkterMottatt: [{ navn: 'Røykeflis – hickory', dato: '2026-09-28' }],
  },
  {
    id: 4,
    navn: 'Sara Lie',
    kallenavn: 'Maltsara',
    rolle: 'Bryggeriskribent',
    status: 'Aktiv',
    kategorier: ['Brygging', 'BBQ'],
    sisteKontakt: datoDagerSiden(44),
    epost: 'sara@maltsara.example.no',
    telefon: '976 54 321',
    kanaler: [
      { plattform: 'Blogg', lenke: 'https://maltsara.example.no' },
      { plattform: 'Instagram', lenke: 'https://instagram.com/maltsara' },
    ],
    avtale: 'Ambassadøravtale – 1 artikkel i måneden og rabattkode',
    nesteEvaluering: '2027-02-01',
    produkterMottatt: [
      { navn: 'Gjæringsbøtte med tappekran', dato: '2026-02-03' },
      { navn: 'Maltkvern', dato: '2026-06-17' },
      { navn: 'Termometer for grill', dato: '2026-09-22' },
    ],
  },
  {
    id: 5,
    navn: 'Erik Nygård',
    kallenavn: 'Steinovnen',
    rolle: 'Matskaper',
    status: 'Inaktiv',
    kategorier: ['Pizza', 'BBQ'],
    sisteKontakt: datoDagerSiden(148),
    epost: 'erik.nygard@example.no',
    telefon: '481 23 456',
    kanaler: [{ plattform: 'YouTube', lenke: 'https://youtube.com/@steinovnen' }],
    avtale: 'Avtale satt på pause etter eget ønske',
    nesteEvaluering: '2027-01-10',
    produkterMottatt: [{ navn: 'Pizzaovn – vedfyrt', dato: '2025-11-14' }],
  },
  {
    id: 6,
    navn: 'Nora Dahl',
    kallenavn: 'Gjærnora',
    rolle: 'Videoskaper',
    status: 'Prøveperiode',
    kategorier: ['Brygging', 'Pizza'],
    sisteKontakt: datoDagerSiden(0),
    epost: 'nora.dahl@example.no',
    telefon: '402 98 765',
    kanaler: [
      { plattform: 'TikTok', lenke: 'https://tiktok.com/@gjaernora' },
      { plattform: 'Instagram', lenke: 'https://instagram.com/gjaernora' },
    ],
    avtale: 'Prøveperiode i 3 måneder – 2 videoer per måned',
    nesteEvaluering: '2027-01-05',
    produkterMottatt: [{ navn: 'Startpakke for hjemmebrygging', dato: '2026-10-10' }],
  },
]
