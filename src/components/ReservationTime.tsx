import { formatDate } from '../reservations'
import type { Reservation } from '../types'

export default function ReservationTime({ reservation }: { reservation: Reservation }) {
  const [startH, startM] = reservation.start.split(":").map(Number)
  const [endH, endM] = reservation.end.split(":").map(Number)

  const hours = ((endH * 60 + endM) - (startH * 60 + startM)) / 60

  return (
    <p>
      <time dateTime={reservation.date}>
        {formatDate(reservation.date)}
      </time>
      {' · klo '}{reservation.start.replace(':', '.')}–{reservation.end.replace(':', '.')} ({hours}h)
    </p>
  )
}
