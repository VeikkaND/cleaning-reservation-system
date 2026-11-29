import { useEffect, useMemo, useState } from 'react'
import AssignmentQueue from './components/AssignmentQueue'
import JanitorsAndOrders from './components/JanitorsAndOrders'
import NewReservation from './components/NewReservation'
import { calculateJanitorHours, createSampleReservations, defaultJanitors, needsJanitor } from './reservations'
import type { Janitor, Reservation, ReservationError } from './types'

const storageKey = 'cleaning-reservations'
const janitorsStorageKey = 'cleaning-janitors'

function loadReservations(): Reservation[] {
  try {
    const saved = localStorage.getItem(storageKey)
    const data = saved ? JSON.parse(saved) : []
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function initialReservations() {
  const reservations = loadReservations()
  const now = Date.now()
  if (reservations.some((reservation) => needsJanitor(reservation, now))) {
    return { reservations, addedSamples: false }
  }

  return {
    reservations: [...reservations, ...createSampleReservations(reservations, now)],
    addedSamples: true,
  }
}

function App() {
  const [initial] = useState(initialReservations)
  const [reservations, setReservations] = useState(initial.reservations)
  const [error, setError] = useState<ReservationError | null>(null)

  useEffect(() => {
    if (!initial.addedSamples) return

    try {
      localStorage.setItem(storageKey, JSON.stringify(initial.reservations))
    } catch (cause) {
      console.error('Esimerkkivarauksia ei voitu tallentaa tähän selaimeen.', cause)
    }
  }, [initial])

  const [janitorRoster] = useState<Janitor[]>(() => {
    try {
      const saved = localStorage.getItem(janitorsStorageKey)
      const data = saved ? JSON.parse(saved) : null
      return Array.isArray(data) ? data : defaultJanitors
    } catch {
      return defaultJanitors
    }
  })
  const janitors = useMemo(() => calculateJanitorHours(janitorRoster, reservations), [janitorRoster, reservations])

  // Reservations are the source for current hours, so the saved totals can be rebuilt on reload.
  useEffect(() => {
    try {
      localStorage.setItem(janitorsStorageKey, JSON.stringify(janitors))
    } catch (cause) {
      console.error('Siivoojien tietoja ei voitu tallentaa tähän selaimeen.', cause)
    }
  }, [janitors])

  // save reservations to localStorage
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

  const panelProps = { reservations, janitors, error, saveReservations }

  return (
    <main>
      <header>
        <h1>Siivousvaraukset</h1>
      </header>

      <div className="workspace">
        <div className="dashboard-main">
          <AssignmentQueue {...panelProps} setError={setError} />
          <NewReservation {...panelProps} setError={setError} />
        </div>
        <JanitorsAndOrders {...panelProps} setError={setError} />
      </div>
    </main>
  )
}

export default App
