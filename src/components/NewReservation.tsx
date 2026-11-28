import type { FormEvent } from 'react'
import { locations, overlaps } from '../reservations'
import type { Reservation, ReservationFormProps } from '../types'

export default function NewReservation({ reservations, error, saveReservations, setError }: ReservationFormProps) {
  function addReservation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const location = String(data.get('location') ?? '')
    const date = String(data.get('date') ?? '')
    const start = String(data.get('start') ?? '')
    const end = String(data.get('end') ?? '')

    if (!locations.has(location) || !date || !start || !end) {
      setError({ target: 'new', message: 'Valitse siivouskohde ja täytä päivämäärä sekä alkamis- ja päättymisaika.' })
      return
    }

    if (end <= start) {
      setError({ target: 'new', message: 'Päättymisajan on oltava alkamisajan jälkeen.' })
      return
    }

    const order: Reservation = { id: crypto.randomUUID(), janitor: null, location, date, start, end }
    if (reservations.some((booking) => booking.location === location && overlaps(booking, order))) {
      setError({ target: 'new', message: 'Kohteella on jo varaus kyseiseen aikaan.' })
      return
    }

    if (saveReservations([...reservations, order], 'new')) form.reset()
  }

  return (
    <details className="panel">
      <summary>Uusi varaus</summary>
      <form className="new-reservation" noValidate onSubmit={addReservation}>
        <label>
          Siivouskohde
          <select name="location" defaultValue="" required>
            <option value="" disabled>Valitse siivouskohde</option>
            {Array.from(locations, ([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
        <label>
          Päivämäärä
          <input name="date" type="date" required />
        </label>
        <div className="time-fields">
          <label>
            Alkamisaika
            <input name="start" type="time" required />
          </label>
          <label>
            Päättymisaika
            <input name="end" type="time" required />
          </label>
        </div>
        <button type="submit">Lisää varaus</button>
        {error?.target === 'new' && <p className="error" role="alert">{error.message}</p>}
      </form>
    </details>
  )
}
