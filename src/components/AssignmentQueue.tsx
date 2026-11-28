import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { findJanitor, locations, needsJanitor, overlaps, startsAt } from '../reservations'
import type { Reservation, ReservationFormProps } from '../types'
import ReservationTime from './ReservationTime'

export default function AssignmentQueue({ reservations, janitors, error, saveReservations, setError }: ReservationFormProps) {
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000)
    return () => window.clearInterval(timer)
  }, [])

  const unassigned = reservations
    .filter((order) => needsJanitor(order, now))
    .sort((a, b) => startsAt(a) - startsAt(b))

  function assignJanitor(event: FormEvent<HTMLFormElement>, order: Reservation) {
    event.preventDefault()
    const janitorId = new FormData(event.currentTarget).get('janitor')
    const janitor = janitors.find((cleaner) => cleaner.id === janitorId)

    if (!janitor) {
      setError({ target: order.id, message: 'Valitse siivooja.' })
      return
    }

    if (reservations.some((booking) => overlaps(booking, order) && findJanitor(janitors, booking.janitor)?.id === janitor.id)) {
      setError({ target: order.id, message: 'Siivoojalla on jo varaus kyseiseen aikaan.' })
      return
    }

    saveReservations(
      reservations.map((booking) => booking.id === order.id ? { ...booking, janitor: janitor.id } : booking),
      order.id,
    )
  }

  return (
    <section className="queue" aria-labelledby="assignment-queue">
      <h2 id="assignment-queue">Tulevat varaukset ilman siivoojaa</h2>
      {unassigned.length === 0 ? (
        <p className="empty">Ei tulevia varauksia ilman siivoojaa.</p>
      ) : (
        <ul className="reservations">
          {unassigned.map((order) => (
            <li key={order.id}>
              <h3 id={`order-${order.id}`}>
                {locations.get(order.location) ?? order.location}{order.isSample && ' (esimerkkivaraus)'}
              </h3>
              <ReservationTime reservation={order} />
              <form className="assignment" aria-labelledby={`order-${order.id}`} noValidate onSubmit={(event) => assignJanitor(event, order)}>
                <label>
                  Siivooja
                  <select name="janitor" defaultValue="" required>
                    <option value="" disabled>Valitse siivooja</option>
                    {janitors.map((janitor) => <option key={janitor.id} value={janitor.id}>{janitor.name}</option>)}
                  </select>
                </label>
                <button type="submit">Vahvista valinta</button>
              </form>
              {error?.target === order.id && <p className="error" role="alert">{error.message}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
