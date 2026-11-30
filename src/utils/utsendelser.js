import { VENTER } from '../data/utsendelser.js'
import { antallDagerSiden } from './dato.js'

// «grense» kommer fra innstillingene (innstillinger.ventetidDager).
export const harVentetLenge = (dager, grense) => dager > grense

// Utsendelser som venter, med antall dager ventet. Lengst ventet først.
export function ventende(utsendelser) {
  return utsendelser
    .filter((u) => u.status === VENTER)
    .map((u) => ({ ...u, dager: antallDagerSiden(u.sendtDato) }))
    .sort((a, b) => b.dager - a.dager)
}

// Per skaper: hvor mange som venter, og hvor lenge den eldste har ventet.
export function ventetidPerSkaper(utsendelser) {
  const perSkaper = {}
  for (const u of ventende(utsendelser)) {
    const forrige = perSkaper[u.skaperId]
    perSkaper[u.skaperId] = {
      antall: (forrige?.antall ?? 0) + 1,
      dager: Math.max(forrige?.dager ?? 0, u.dager),
    }
  }
  return perSkaper
}

export function formaterVentetid(dager) {
  if (dager === 0) return 'Sendt i dag'
  if (dager === 1) return 'Ventet 1 dag'
  return `Ventet ${dager} dager`
}
