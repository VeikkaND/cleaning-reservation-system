import { formatHours } from '../reservations'
import type { Janitor } from '../types'

export default function JanitorHours({ janitor, showWarning = false }: { janitor: Janitor; showWarning?: boolean }) {
  const overLimit = janitor.currentHours > janitor.maxHours

  return (
    <span className="janitor-hours">
      (<span className={overLimit ? 'hours-over-limit' : undefined}>{formatHours(janitor.currentHours)}</span>
      {' / '}{formatHours(janitor.maxHours)} h)
      {overLimit && showWarning && (
        <span className="hours-warning" role="img" aria-label="Enimmäistuntimäärä ylittyy" title="Enimmäistuntimäärä ylittyy">
          !
        </span>
      )}
    </span>
  )
}
