import { findJanitor, formatDate, locations, startsAt } from '../reservations'
import type { ReservationPanelProps } from '../types'
import ReservationTime from './ReservationTime'

const hoursFormat = new Intl.NumberFormat('fi-FI', { maximumFractionDigits: 2 })

export default function JanitorsAndOrders({ reservations, janitors, error, saveReservations }: ReservationPanelProps) {
  const orderedReservations = [...reservations].sort((a, b) => startsAt(a) - startsAt(b))

  return (
    <aside className="panel" aria-label="Siivoojat ja siivoustilaukset">
      <section aria-labelledby="janitors">
        <h2 id="janitors">Siivoojat</h2>
        <ul className="roster">
          {janitors.map((janitor) => (
            <li key={janitor.id}>
              {janitor.name} ({hoursFormat.format(janitor.currentHours)} / {hoursFormat.format(janitor.maxHours)} h)
            </li>
          ))}
        </ul>
      </section>
      <section className="location-section" aria-labelledby="ordered-locations">
        <h2 id="ordered-locations">Siivoustilaukset</h2>
        {reservations.length === 0 ? (
          <p className="empty">Siivoustilauksia ei vielä ole.</p>
        ) : (
          <ul className="reservations location-orders">
            {orderedReservations.map((order) => (
              <li key={order.id}>
                <h3>{locations.get(order.location) ?? order.location}{order.isSample && ' (esimerkkivaraus)'}</h3>
                <ReservationTime reservation={order} />
                <p>{findJanitor(janitors, order.janitor)?.name ?? order.janitor ?? 'Siivoojaa ei ole valittu'}</p>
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
  )
}
