import { trendUker } from '../data/trender.js'
import { iDag, leggTilDager } from './dato.js'
import { kalenderperiode } from './periode.js'

// Trendene for ukene som overlapper perioden, nyeste uke først. En trend som
// går igjen flere uker vises én gang, med beskrivelsen fra den nyeste uken.
export function trenderForPeriode(periode, idag = iDag()) {
  const denneMandag = kalenderperiode('uke', idag).fra
  const sett = new Set()
  const resultat = []
  for (let i = trendUker.length - 1; i >= 0; i--) {
    const fra = leggTilDager(denneMandag, -7 * (trendUker.length - 1 - i))
    const til = leggTilDager(fra, 6)
    if (til < periode.fra || fra > periode.til) continue
    for (const t of trendUker[i].trender) {
      if (sett.has(t.id)) continue
      sett.add(t.id)
      resultat.push(t)
    }
  }
  return resultat
}
