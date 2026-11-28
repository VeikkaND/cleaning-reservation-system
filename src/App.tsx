import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Reservation } from './types'

const janitors = ['Alex Morgan', 'Jordan Lee', 'Sam Taylor']
const locations = new Map([
  ['Main Office', 'Päätoimisto'],
  ['Community Center', 'Asukastalo'],
  ['Library', 'Kirjasto'],
])
const storageKey = 'cleaning-reservations'
const dateFormat = new Intl.DateTimeFormat('fi-FI', { dateStyle: 'medium' })

function formatDate(date: string) {
  return dateFormat.format(new Date(`${date}T00:00:00`))
}

function startsAt(reservation: Reservation) {
  return new Date(`${reservation.date}T${reservation.start}`).getTime()
}

function overlaps(a: Reservation, b: Reservation) {
  return a.date === b.date && a.start < b.end && a.end > b.start
}

function ReservationTime({ reservation }: { reservation: Reservation }) {
  return (
    <p>
      <time dateTime={reservation.date}>
        {formatDate(reservation.date)}
      </time>
      {' · klo '}{reservation.start.replace(':', '.')}–{reservation.end.replace(':', '.')}
    </p>
  )
}

function App() {
  const [reservations, setReservations] = useState<Reservation[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      const data = saved ? JSON.parse(saved) : []
      return Array.isArray(data) ? data : []
    } catch {
      return []
    }
  })
  const [error, setError] = useState<{ target: string; message: string } | null>(null)
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000)
    return () => window.clearInterval(timer)
  }, [])

  const orderedReservations = [...reservations].sort((a, b) => startsAt(a) - startsAt(b))
  const unassigned = orderedReservations.filter((order) => !order.janitor && startsAt(order) >= now)

  function saveReservations(next: Reservation[], target: string) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setReservations(next)
      setError(null)
      return true
    } catch {
      setError({ target, message: 'Varauksia ei voitu tallentaa tähän selaimeen.' })
      return false
    }
  }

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

  function assignJanitor(event: FormEvent<HTMLFormElement>, order: Reservation) {
    event.preventDefault()
    const janitor = String(new FormData(event.currentTarget).get('janitor') ?? '')

    if (!janitors.includes(janitor)) {
      setError({ target: order.id, message: 'Valitse siivooja.' })
      return
    }

    if (reservations.some((booking) => booking.janitor === janitor && overlaps(booking, order))) {
      setError({ target: order.id, message: 'Siivoojalla on jo varaus kyseiseen aikaan.' })
      return
    }

    saveReservations(
      reservations.map((booking) => booking.id === order.id ? { ...booking, janitor } : booking),
      order.id,
    )
  }

  return (
    <main>
      <header>
        <h1>Siivousvaraukset</h1>
      </header>

      <div className="workspace">
        <div className="dashboard-main">
          <section className="queue" aria-labelledby="assignment-queue">
            <h2 id="assignment-queue">Tulevat varaukset ilman siivoojaa</h2>
            {unassigned.length === 0 ? (
              <p className="empty">Ei tulevia varauksia ilman siivoojaa.</p>
            ) : (
              <ul className="reservations">
                {unassigned.map((order) => (
                  <li key={order.id}>
                    <h3 id={`order-${order.id}`}>{locations.get(order.location) ?? order.location}</h3>
                    <ReservationTime reservation={order} />
                    <form className="assignment" aria-labelledby={`order-${order.id}`} noValidate onSubmit={(event) => assignJanitor(event, order)}>
                      <label>
                        Siivooja
                        <select name="janitor" defaultValue="" required>
                          <option value="" disabled>Valitse siivooja</option>
                          {janitors.map((janitor) => <option key={janitor}>{janitor}</option>)}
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
        </div>

        <aside className="panel" aria-label="Siivoojat ja siivoustilaukset">
          <section aria-labelledby="janitors">
            <h2 id="janitors">Siivoojat</h2>
            <ul className="roster">
              {janitors.map((janitor) => <li key={janitor}>{janitor}</li>)}
            </ul>
          </section>
          <section className="location-section" aria-labelledby="ordered-locations">
            <h2 id="ordered-locations">Siivoustilaukset</h2>
            {orderedReservations.length === 0 ? (
              <p className="empty">Siivoustilauksia ei vielä ole.</p>
            ) : (
              <ul className="reservations location-orders">
                {orderedReservations.map((order) => (
                  <li key={order.id}>
                    <h3>{locations.get(order.location) ?? order.location}</h3>
                    <ReservationTime reservation={order} />
                    <p>{order.janitor ?? 'Siivoojaa ei ole valittu'}</p>
                    <button
                      className="cancel"
                      type="button"
                      aria-label={`Peru kohteen ${locations.get(order.location) ?? order.location} varaus ${formatDate(order.date)} klo ${order.start.replace(':', '.')}`}
                      onClick={() => saveReservations(reservations.filter((booking) => booking.id !== order.id), `cancel-${order.id}`)}
                    >
                      Peru varaus
                    </button>
                    {error?.target === `cancel-${order.id}` && <p className="error" role="alert">{error.message}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </main>
  )
}

export default App
