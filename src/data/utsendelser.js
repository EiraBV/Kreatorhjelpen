import { datoDagerSiden } from '../utils/dato.js'

// Produkter Carsten har sendt til skapere i håp om å få innhold tilbake.
// Datoene er relative til i dag, så eksemplene alltid har ulik alder.
// Ved første lasting lagres de i localStorage og eldes deretter som vanlig.

export const VENTER = 'Venter på innhold'
export const MOTTATT = 'Innhold mottatt'

const sendt = (dager) => datoDagerSiden(dager)

export const utsendelser = [
  { id: 1, skaperId: 4, produkt: 'Gjærpakke – Kveik Voss', sendtDato: sendt(32), status: VENTER },
  { id: 2, skaperId: 2, produkt: 'Surdeigsstarter og 00-mel', sendtDato: sendt(9), status: VENTER },
  { id: 3, skaperId: 3, produkt: 'Røykeflis – eple og kirsebær', sendtDato: sendt(21), status: VENTER },
  { id: 4, skaperId: 3, produkt: 'Grillhansker', sendtDato: sendt(21), status: VENTER },
  { id: 5, skaperId: 4, produkt: 'Juleølsett – maltmiks', sendtDato: sendt(41), status: VENTER },
  { id: 6, skaperId: 6, produkt: 'Hydrometer og målesylinder', sendtDato: sendt(18), status: MOTTATT, mottattDato: sendt(6) },
  { id: 7, skaperId: 5, produkt: 'Pizzaspade i tre', sendtDato: sendt(67), status: VENTER },
  { id: 8, skaperId: 2, produkt: 'Trekk til pizzaovn', sendtDato: sendt(2), status: VENTER },

  { id: 9, skaperId: 1, produkt: 'Humlepakke – amerikansk IPA', sendtDato: sendt(84), status: MOTTATT, mottattDato: sendt(62) },
  { id: 10, skaperId: 2, produkt: 'Pizzastein og spade', sendtDato: sendt(108), status: MOTTATT, mottattDato: sendt(99) },
  { id: 11, skaperId: 4, produkt: 'Termometer for grill', sendtDato: sendt(66), status: MOTTATT, mottattDato: sendt(52) },
  { id: 12, skaperId: 6, produkt: 'Startpakke for hjemmebrygging', sendtDato: sendt(48), status: MOTTATT, mottattDato: sendt(34) },
]
