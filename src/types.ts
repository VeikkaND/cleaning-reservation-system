export type Reservation = {
  id: string
  janitor: string | null // Janitor ID, or a name in older reservations.
  location: string
  date: string
  start: string
  end: string
  isSample?: boolean
}

export type ReservationError = {
  target: string
  message: string
}

export type ReservationPanelProps = {
  reservations: Reservation[]
  janitors: Janitor[]
  error: ReservationError | null
  saveReservations: (next: Reservation[], target: string) => boolean
}

export type ReservationFormProps = ReservationPanelProps & {
  setError: (error: ReservationError | null) => void
}

export type Janitor = {
  id: string
  name: string
  maxHours: number
  currentHours: number
}
