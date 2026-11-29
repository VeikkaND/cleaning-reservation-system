import { useEffect, useRef } from 'react'
import { locations } from '../reservations'
import type { Janitor, Reservation, ReservationError } from '../types'
import JanitorDropdown from './JanitorDropdown'
import ReservationTime from './ReservationTime'

type JanitorOrdersDialogProps = {
  janitor: Janitor
  janitors: Janitor[]
  orders: Reservation[]
  error: ReservationError | null
  onChangeAssignment: (order: Reservation, janitorId: string | null, target: string) => boolean
  onClose: () => void
}

export default function JanitorOrdersDialog({ janitor, janitors, orders, error, onChangeAssignment, onClose }: JanitorOrdersDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [])

  function close() {
    dialog.current?.close()
    onClose()
  }

  function changeAssignment(order: Reservation, janitorId: string | null, target: string) {
    if (onChangeAssignment(order, janitorId, target)) closeButton.current?.focus()
  }

  return (
    <dialog
      ref={dialog}
      className="reservation-dialog janitor-orders-dialog"
      aria-labelledby="janitor-orders-title"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
    >
      <div className="janitor-orders-heading">
        <h2 id="janitor-orders-title">{janitor.name} – siivoustilaukset</h2>
        <button ref={closeButton} className="secondary-button" type="button" onClick={close}>Sulje</button>
      </div>
      {orders.length === 0 ? (
        <p className="empty">Siivoojalle ei ole osoitettu varauksia.</p>
      ) : (
        <ul className="reservations">
          {orders.map((order) => {
            const target = `janitor-order-${order.id}`

            return (
              <li key={order.id}>
                <h3 id={target}>{locations.get(order.location) ?? order.location}{order.isSample && ' (esimerkkivaraus)'}</h3>
                <ReservationTime reservation={order} />
                <form
                  className="edit-janitor-form"
                  aria-labelledby={target}
                  noValidate
                  onSubmit={(event) => {
                    event.preventDefault()
                    const janitorId = String(new FormData(event.currentTarget).get('janitor') ?? '')
                    if (janitorId !== janitor.id) changeAssignment(order, janitorId, target)
                  }}
                >
                  <JanitorDropdown janitors={janitors} defaultValue={janitor.id} />
                  <div className="janitor-orders-actions">
                    <button type="submit">Tallenna vaihto</button>
                    <button className="secondary-button" type="button" onClick={() => changeAssignment(order, null, target)}>
                      Poista siivoojan valinta
                    </button>
                  </div>
                  {error?.target === target && <p className="error" role="alert">{error.message}</p>}
                </form>
              </li>
            )
          })}
        </ul>
      )}
    </dialog>
  )
}
