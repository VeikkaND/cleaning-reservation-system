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

export function formatDate(date: string) {
  return dateFormat.format(new Date(`${date}T00:00:00`))
}

export function startsAt(reservation: Reservation) {
  return new Date(`${reservation.date}T${reservation.start}`).getTime()
}

export function overlaps(a: Reservation, b: Reservation) {
  return a.date === b.date && a.start < b.end && a.end > b.start
}

export function findJanitor(janitors: Janitor[], reference: Reservation['janitor']) {
  return janitors.find((janitor) => janitor.id === reference)
    ?? janitors.find((janitor) => janitor.name === reference)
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
