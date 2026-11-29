import { useEffect, useId, useRef, useState } from 'react'
import type { Janitor } from '../types'
import JanitorHours from './JanitorHours'

type JanitorDropdownProps = {
  janitors: Janitor[]
  defaultValue?: string
  autoFocus?: boolean
}

export default function JanitorDropdown({ janitors, defaultValue = '', autoFocus = false }: JanitorDropdownProps) {
  const [selectedId, setSelectedId] = useState(defaultValue)
  const details = useRef<HTMLDetailsElement>(null)
  const summary = useRef<HTMLElement>(null)
  const labelId = useId()
  const valueId = useId()
  const selected = janitors.find((janitor) => janitor.id === selectedId)

  useEffect(() => {
    if (autoFocus) summary.current?.focus()
  }, [autoFocus])

  function closeDropdown() {
    summary.current?.focus()
    if (details.current) details.current.open = false
  }

  return (
    <div className="janitor-field">
      <span id={labelId}>Siivooja</span>
      <details
        ref={details}
        className="janitor-dropdown"
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
            event.currentTarget.open = false
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && event.currentTarget.open) {
            event.preventDefault()
            closeDropdown()
          }
        }}
      >
        <summary ref={summary} aria-labelledby={`${labelId} ${valueId}`}>
          <span id={valueId}>
            {selected ? <>{selected.name} <JanitorHours janitor={selected} /></> : 'Valitse siivooja'}
          </span>
        </summary>
        <div className="janitor-options" role="radiogroup" aria-labelledby={labelId}>
          {janitors.map((janitor) => (
            <label key={janitor.id}>
              <input
                type="radio"
                name="janitor"
                value={janitor.id}
                checked={janitor.id === selectedId}
                onChange={() => setSelectedId(janitor.id)}
                onClick={(event) => {
                  if (event.detail > 0) closeDropdown()
                }}
              />
              <span>{janitor.name} <JanitorHours janitor={janitor} /></span>
            </label>
          ))}
        </div>
      </details>
    </div>
  )
}
