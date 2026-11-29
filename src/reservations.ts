import type { Janitor, Reservation } from './types'

export const defaultJanitors: Janitor[] = [
  {id: "1", name: "Matti Meikäläinen", maxHours: 30, currentHours: 0},
  {id: "2", name: "Tiina Testaaja", maxHours: 30, currentHours: 0},
  {id: "3", name: "Mikko Mallikas", maxHours: 30, currentHours: 0},
]

export const locations = new Map([
  ['Main Office', 'Päätoimisto'],
  ['Community Center', 'Asukastalo'],
  ['Library', 'Kirjasto'],
])

const dateFormat = new Intl.DateTimeFormat('fi-FI', { dateStyle: 'medium' })
const hoursFormat = new Intl.NumberFormat('fi-FI', { maximumFractionDigits: 2 })

export function formatDate(date: string) {
  return dateFormat.format(new Date(`${date}T00:00:00`))
}

export function formatHours(hours: number) {
  return hoursFormat.format(hours)
}

export function startsAt(reservation: Reservation) {
  return new Date(`${reservation.date}T${reservation.start}`).getTime()
}

export function needsJanitor(reservation: Reservation, now: number) {
  return !reservation.janitor && startsAt(reservation) >= now
}

export function overlaps(a: Reservation, b: Reservation) {
  return a.date === b.date && a.start < b.end && a.end > b.start
}

export function createSampleReservations(reservations: Reservation[], now: number): Reservation[] {
  const templates = [
    { location: 'Main Office', start: '09:00', end: '10:30' },
    { location: 'Library', start: '13:00', end: '14:00' },
  ]
  const day = new Date(now)

  return templates.map((template, index) => {
    const sample: Reservation = {
      ...template,
      id: '',
      date: '',
      janitor: null,
      isSample: true,
    }

    do {
      day.setDate(day.getDate() + 1)
      const month = String(day.getMonth() + 1).padStart(2, '0')
      const date = String(day.getDate()).padStart(2, '0')
      sample.date = `${day.getFullYear()}-${month}-${date}`
      sample.id = `sample-${index + 1}-${sample.date}`
    } while (reservations.some((booking) =>
      booking.id === sample.id || (booking.location === sample.location && overlaps(booking, sample)),
    ))

    return sample
  })
}

export function findJanitor(janitors: Janitor[], reference: Reservation['janitor']) {
  return janitors.find((janitor) => janitor.id === reference)
    ?? janitors.find((janitor) => janitor.name === reference)
}

export function hasJanitorConflict(reservations: Reservation[], janitors: Janitor[], order: Reservation, janitorId: string) {
  return reservations.some((booking) =>
    booking.id !== order.id && overlaps(booking, order) && findJanitor(janitors, booking.janitor)?.id === janitorId,
  )
}

function timeInMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function calculateJanitorHours(janitors: Janitor[], reservations: Reservation[]) {
  const minutesByJanitor = new Map<string, number>()

  for (const reservation of reservations) {
    const janitor = findJanitor(janitors, reservation.janitor)
    if (!janitor) continue

    const duration = timeInMinutes(reservation.end) - timeInMinutes(reservation.start)
    if (Number.isFinite(duration) && duration > 0) {
      minutesByJanitor.set(janitor.id, (minutesByJanitor.get(janitor.id) ?? 0) + duration)
    }
  }

  return janitors.map((janitor) => ({
    ...janitor,
    currentHours: (minutesByJanitor.get(janitor.id) ?? 0) / 60,
  }))
}
