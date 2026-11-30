import { LastNedIkon } from './Ikoner.jsx'
import { eksportKnapp } from './stil.js'

function EksportKnapp(props) {
  return (
    <button type="button" className={eksportKnapp} {...props}>
      <LastNedIkon className="size-4" />
      Eksporter
    </button>
  )
}

export default EksportKnapp
