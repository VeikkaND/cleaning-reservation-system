import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { findJanitor, formatDate, hasJanitorConflict, locations, startsAt } from '../reservations'
import type { Reservation, ReservationFormProps } from '../types'
import ReservationTime from './ReservationTime'

const hoursFormat = new Intl.NumberFormat('fi-FI', { maximumFractionDigits: 2 })

export default function JanitorsAndOrders({ reservations, janitors, error, saveReservations, setError }: ReservationFormProps) {
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  const orderedReservations = [...reservations].sort((a, b) => startsAt(a) - startsAt(b))

  function changeEditor(orderId: string | null) {
    if (error?.target === `edit-${editingOrderId}`) setError(null)
    if (orderId === null) editButton.current?.focus()
    setEditingOrderId(orderId)
  }

  function updateJanitor(event: FormEvent<HTMLFormElement>, order: Reservation) {
    event.preventDefault()
    const janitorId = new FormData(event.currentTarget).get('janitor')
    const janitor = janitors.find((cleaner) => cleaner.id === janitorId)
    const target = `edit-${order.id}`

    if (!janitor) {
      setError({ target, message: 'Valitse siivooja.' })
      return
    }

    if (hasJanitorConflict(reservations, janitors, order, janitor.id)) {
      setError({ target, message: 'Siivoojalla on jo varaus kyseiseen aikaan.' })
      return
    }

    const updated = reservations.map((booking) => booking.id === order.id ? { ...booking, janitor: janitor.id } : booking)
    if (saveReservations(updated, target)) changeEditor(null)
  }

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
            {orderedReservations.map((order) => {
              const location = locations.get(order.location) ?? order.location
              const janitor = findJanitor(janitors, order.janitor)
              const isEditing = editingOrderId === order.id
              const editorId = `edit-janitor-${order.id}`
              const orderLabel = `${location}, ${formatDate(order.date)} klo ${order.start.replace(':', '.')}`

              return (
                <li key={order.id}>
                  <h3>{location}{order.isSample && ' (esimerkkivaraus)'}</h3>
                  <ReservationTime reservation={order} />
                  <div className="ordered-janitor-row">
                    <p className={order.janitor ? undefined : 'ordered-janitor-unassigned'}>
                      {janitor?.name ?? order.janitor ?? 'Siivoojaa ei ole valittu'}
                    </p>
                    <button
                      ref={isEditing ? editButton : undefined}
                      className="edit-janitor"
                      type="button"
                      aria-label={`${isEditing ? 'Sulje siivoojan muokkaus' : 'Muokkaa siivoojaa'} (${orderLabel})`}
                      aria-expanded={isEditing}
                      aria-controls={isEditing ? editorId : undefined}
                      onClick={() => changeEditor(isEditing ? null : order.id)}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m14 6 4 4M4 20l4.5-1 11-11a2.83 2.83 0 0 0-4-4l-11 11L4 20Z" />
                      </svg>
                    </button>
                  </div>
                  {isEditing && (
                    <form
                      id={editorId}
                      className="edit-janitor-form"
                      noValidate
                      onSubmit={(event) => updateJanitor(event, order)}
                      onKeyDown={(event) => {
                        if (event.key === 'Escape' && !event.defaultPrevented) changeEditor(null)
                      }}
                    >
                      <label>
                        Siivooja
                        <select name="janitor" defaultValue={janitor?.id ?? ''} autoFocus required>
                          <option value="" disabled>Valitse siivooja</option>
                          {janitors.map((cleaner) => <option key={cleaner.id} value={cleaner.id}>{cleaner.name}</option>)}
                        </select>
                      </label>
                      <button type="submit">Tallenna</button>
                      {error?.target === `edit-${order.id}` && <p className="error" role="alert">{error.message}</p>}
                    </form>
                  )}
                  <button
                    className="cancel"
                    type="button"
                    aria-label={`Peru kohteen ${location} varaus ${formatDate(order.date)} klo ${order.start.replace(':', '.')}`}
                    onClick={() => {
                      if (saveReservations(reservations.filter((booking) => booking.id !== order.id), `cancel-${order.id}`) && isEditing) {
                        setEditingOrderId(null)
                      }
                    }}
                  >
                    Peru varaus
                  </button>
                  {error?.target === `cancel-${order.id}` && <p className="error" role="alert">{error.message}</p>}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </aside>
  )
}
