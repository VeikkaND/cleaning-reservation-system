import { formatDate } from '../reservations'
import type { Reservation } from '../types'

export default function ReservationTime({ reservation }: { reservation: Reservation }) {
  return (
    <p>
      <time dateTime={reservation.date}>
        {formatDate(reservation.date)}
      </time>
      {' · klo '}{reservation.start.replace(':', '.')}–{reservation.end.replace(':', '.')}
    </p>
  )
}
