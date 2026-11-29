import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { findJanitor, formatDate, hasJanitorConflict, locations, startsAt } from '../reservations'
import type { Reservation, ReservationFormProps } from '../types'
import JanitorDropdown from './JanitorDropdown'
import JanitorHours from './JanitorHours'
import ReservationTime from './ReservationTime'

export default function JanitorsAndOrders({ reservations, janitors, error, saveReservations, setError }: ReservationFormProps) {
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null)
  const [orderToCancel, setOrderToCancel] = useState<Reservation | null>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  const cancellationDialog = useRef<HTMLDialogElement>(null)
  const ordersHeading = useRef<HTMLHeadingElement>(null)
  const orderedReservations = [...reservations].sort((a, b) => startsAt(a) - startsAt(b))

  useEffect(() => {
    if (orderToCancel) cancellationDialog.current?.showModal()
  }, [orderToCancel])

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

  function closeCancellation() {
    if (error?.target === `cancel-${orderToCancel?.id}`) setError(null)
    cancellationDialog.current?.close()
    setOrderToCancel(null)
  }

  function confirmCancellation() {
    if (!orderToCancel) return

    const next = reservations.filter((booking) => booking.id !== orderToCancel.id)
    if (!saveReservations(next, `cancel-${orderToCancel.id}`)) return

    if (editingOrderId === orderToCancel.id) setEditingOrderId(null)
    closeCancellation()
    ordersHeading.current?.focus()
  }

  return (
    <aside className="panel" aria-label="Siivoojat ja siivoustilaukset">
      <section aria-labelledby="janitors">
        <h2 id="janitors">Siivoojat</h2>
        <ul className="roster">
          {janitors.map((janitor) => (
            <li key={janitor.id}>
              {janitor.name}{' '}
              <JanitorHours janitor={janitor} showWarning />
            </li>
          ))}
        </ul>
      </section>
      <section className="location-section" aria-labelledby="ordered-locations">
        <h2 id="ordered-locations" ref={ordersHeading} tabIndex={-1}>Siivoustilaukset</h2>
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
                      <JanitorDropdown janitors={janitors} defaultValue={janitor?.id} autoFocus />
                      <button type="submit">Tallenna</button>
                      {error?.target === `edit-${order.id}` && <p className="error" role="alert">{error.message}</p>}
                    </form>
                  )}
                  <button
                    className="cancel"
                    type="button"
                    aria-haspopup="dialog"
                    aria-label={`Peru kohteen ${location} varaus ${formatDate(order.date)} klo ${order.start.replace(':', '.')}`}
                    onClick={() => setOrderToCancel(order)}
                  >
                    Peru varaus
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>
      <dialog
        ref={cancellationDialog}
        className="cancellation-dialog"
        aria-labelledby="cancellation-title"
        aria-describedby="cancellation-details"
        onCancel={(event) => {
          event.preventDefault()
          closeCancellation()
        }}
      >
        <h2 id="cancellation-title">Perutaanko varaus?</h2>
        <div id="cancellation-details">
          {orderToCancel && (
            <>
              <p>{locations.get(orderToCancel.location) ?? orderToCancel.location}</p>
              <ReservationTime reservation={orderToCancel} />
            </>
          )}
        </div>
        {error?.target === `cancel-${orderToCancel?.id}` && <p className="error" role="alert">{error.message}</p>}
        <div className="cancellation-actions">
          <button className="keep-reservation" type="button" onClick={closeCancellation}>Säilytä varaus</button>
          <button className="confirm-cancellation" type="button" onClick={confirmCancellation}>Peru varaus</button>
        </div>
      </dialog>
    </aside>
  )
}
